using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Newtonsoft.Json.Linq;

namespace ProStats
{
    public enum SyncStatus
    {
        Idle,
        Syncing,
        Retrying,
        Error
    }

    public class SyncStatusChangedEventArgs : EventArgs
    {
        public SyncStatus Status { get; set; }
        public int PendingEventCount { get; set; }
        public string Message { get; set; }
    }

    /// <summary>Outcome of one sync attempt (manual or auto), returned so callers
    /// (Form1's Send Events button, half-time, end-match, app close) can show the
    /// right message without re-deriving it from StatusChanged side effects.</summary>
    public class SyncResult
    {
        /// <summary>True if there were any unsynced events to consider at all.
        /// False means "nothing to send" — the caller should show
        /// "Already synced — no new events to send." and no HTTP request was made.</summary>
        public bool HadNewEvents { get; set; }

        /// <summary>True if every batch that was attempted succeeded (or there was
        /// nothing to send). False means at least one batch failed after retries —
        /// the cursor was advanced as far as contiguous ACKs allowed and the rest
        /// remains pending for the next sync attempt.</summary>
        public bool Success { get; set; } = true;

        /// <summary>Number of events that were part of this attempt (0 if nothing
        /// was pending).</summary>
        public int EventCount { get; set; }

        /// <summary>Number of batches this attempt was split into.</summary>
        public int BatchCount { get; set; }

        public string ErrorMessage { get; set; }
    }

    /// <summary>
    /// Owns the "get events from the local log to the server" pipeline:
    /// event-driven byte-threshold auto-sync (no polling), byte-capped batching
    /// (via EventBatchBuilder), sequential in-order sends, ACK-driven cursor
    /// advancement, and retry with backoff on failure.
    ///
    /// TRIGGERS (all funnel through the same gated RunSyncCycleAsync):
    ///   - NotifyEventAppended: called once per persisted event; accumulates the
    ///     event's serialized byte size and, once pending bytes cross
    ///     AutoSyncThresholdBytes, kicks off an auto-sync (fire-and-forget).
    ///   - TriggerSyncNow: force-flush. Sends everything unsynced regardless of
    ///     size. Used by "Send Events", half-time, end-match, and app close.
    ///
    /// Both trigger paths call the SAME RunSyncCycleAsync, which always sends
    /// ALL currently-unsynced events (there is no partial/threshold-only send) —
    /// the byte threshold only decides WHEN an auto-sync fires, never how much
    /// of the backlog it sends.
    ///
    /// PENDING-BYTES ACCOUNTING: rather than hand-decrementing a running total
    /// (which can drift if events are appended mid-sync), pending bytes are
    /// always reconciled from the log/cursor at the end of every sync attempt:
    /// sum of serialized sizes of events with LocalSeq > LastSyncedLocalSeq.
    /// This makes the counter self-healing.
    ///
    /// WIRE CONTRACT — matches backend/routes/events.js POST /batch as of the
    /// Event.js unique-index + events.js rewrite:
    ///   Request:  { matchId, batchId, events: [ {..., matchId, sequence, ...} ] }
    ///   Response: { batchId, matchId, acceptedSequences: [n, n, ...],
    ///               acceptedCount, requestedCount, failures?: [...] }
    /// `sequence` on the wire IS MatchEvent.LocalSeq — the server's unique
    /// index is on (matchId, sequence), so a resent event whose LocalSeq was
    /// already inserted comes back as a duplicate-key error, which the server
    /// folds into acceptedSequences rather than reporting as a failure. That's
    /// the actual idempotency mechanism; there is no separate eventId concept
    /// server-side, so EventId (the GUID) is NOT sent or checked on the wire —
    /// it stays purely a local/log concern.
    ///
    /// TRANSLATION GAP: the local MatchEvent (PlayerInfo string, Action
    /// string like "Shot (Goal) - Right Foot") is not the same shape as the
    /// DB's Event schema (eventType, success, attributes, teamId, playerId).
    /// That translation currently only exists as Form1.ParseEventAction (plus
    /// its Try* helpers) — private, UI-adjacent code this class has no access
    /// to. Rather than duplicating or guessing at that logic, SyncManager
    /// takes it as an injected delegate. When Form1 is wired up, pass a
    /// function that wraps the existing ParseEventAction/player-lookup logic
    /// (likely worth extracting into a standalone mapper class at that point,
    /// since it needs playerNumbers/playerTeams lookups Form1 owns).
    /// </summary>
    public class SyncManager : IDisposable
    {
        private readonly EventLogStore _log;
        private readonly SyncState _syncState;
        private readonly HttpClient _httpClient;
        private readonly string _apiBaseUrl;
        private readonly string _matchId;

        /// <summary>Maps a local MatchEvent to the JSON shape the DB's Event
        /// schema expects (eventType, success, half, minute, second, videoTime,
        /// location, normalizedLocation, attributes, teamId?, playerId?).
        /// Must NOT set "matchId" or "sequence" — SyncManager sets those
        /// itself (sequence = evt.LocalSeq) so they can never drift from what
        /// the cursor/idempotency logic expects.</summary>
        private readonly Func<MatchEvent, JObject> _eventPayloadMapper;

        private readonly SemaphoreSlim _syncGate = new SemaphoreSlim(1, 1);

        // --- Event-driven byte counter (replaces the old 7s background timer) ---
        private readonly object _bytesLock = new object();
        private long _pendingBytes;
        private volatile bool _shuttingDown;

        private const long AutoSyncThresholdBytes = 70 * 1024;

        private const int MaxRetries = 5;
        private static readonly TimeSpan[] BackoffDelays = new[]
        {
            TimeSpan.FromSeconds(1),
            TimeSpan.FromSeconds(2),
            TimeSpan.FromSeconds(5),
            TimeSpan.FromSeconds(10),
            TimeSpan.FromSeconds(20),
        };

        public event EventHandler<SyncStatusChangedEventArgs> StatusChanged;

        public SyncManager(
            EventLogStore log,
            SyncState syncState,
            string apiBaseUrl,
            string matchId,
            Func<MatchEvent, JObject> eventPayloadMapper,
            HttpClient httpClient = null)
        {
            _log = log ?? throw new ArgumentNullException(nameof(log));
            _syncState = syncState ?? throw new ArgumentNullException(nameof(syncState));
            _apiBaseUrl = apiBaseUrl;
            _matchId = matchId;
            _eventPayloadMapper = eventPayloadMapper ?? throw new ArgumentNullException(nameof(eventPayloadMapper));
            _httpClient = httpClient ?? new HttpClient();

            // Seed the counter from whatever's already unsynced on disk (e.g.
            // resuming a match after a crash/restart) rather than starting at 0
            // and silently under-counting until the next new event arrives.
            RecalculatePendingBytes();
        }

        /// <summary>Call once, right after a MatchEvent is durably appended to the
        /// log (EventLogStore.Append), so the byte counter and threshold check
        /// happen in the same place regardless of which UI action created the
        /// event. Tombstones/undo records are not counted or sent, so pass only
        /// real events — Form1 already filters this naturally since undo goes
        /// through AppendTombstone, not this path.</summary>
        public void NotifyEventAppended(MatchEvent evt)
        {
            if (evt == null || evt.RecordType != EventRecordType.Event)
                return;

            long size = ComputeByteSize(evt);
            bool shouldTrigger;
            lock (_bytesLock)
            {
                _pendingBytes += size;
                shouldTrigger = !_shuttingDown && _pendingBytes >= AutoSyncThresholdBytes;
            }

            if (shouldTrigger)
            {
                _ = Task.Run(async () =>
                {
                    try
                    {
                        await RunSyncCycleAsync(isManual: false).ConfigureAwait(false);
                    }
                    catch (Exception ex)
                    {
                        System.Diagnostics.Debug.WriteLine($"[Sync] Unhandled exception in auto-sync trigger: {ex}");
                    }
                });
            }
        }

        /// <summary>Marks the manager as shutting down: no further auto-sync
        /// triggers will be scheduled from NotifyEventAppended. Call this before
        /// performing the final force-flush on app close so a late-arriving
        /// event during that flush can't spawn a second, overlapping sync.</summary>
        public void PrepareForShutdown()
        {
            _shuttingDown = true;
        }

        /// <summary>Force flush: sends every currently unsynced event regardless
        /// of the 70KB auto-sync threshold. Used by "Send Events", half-time,
        /// end-match, and app close. If there is nothing unsynced, no HTTP
        /// request is made and the result reports HadNewEvents = false.</summary>
        public Task<SyncResult> TriggerSyncNow() => RunSyncCycleAsync(isManual: true);

        /// <summary>Pushes a single already-amended event (Assist/Key Pass upgrade)
        /// to the backend by (matchId, sequence), for the case where the event was
        /// already synced — and its LocalSeq already passed by the cursor — before
        /// the amendment happened, so it will never appear in a normal sync cycle's
        /// unsynced list. Does not touch LastSyncedLocalSeq or the pending-bytes
        /// counter; this is a side-channel update, not part of the ordered batch
        /// pipeline. Uses SendAsync with an explicit PATCH HttpMethod since this
        /// project targets .NET Framework 4.7.2, where HttpClient has no built-in
        /// PatchAsync.</summary>
        public async Task<bool> SyncAmendmentAsync(MatchEvent amendedEvent)
        {
            if (amendedEvent == null) return false;

            try
            {
                JObject payload = _eventPayloadMapper(amendedEvent);
                string url = $"{_apiBaseUrl}/events/match/{_matchId}/sequence/{amendedEvent.LocalSeq}";

                using (var request = new HttpRequestMessage(new HttpMethod("PATCH"), url))
                {
                    request.Content = new StringContent(payload.ToString(), Encoding.UTF8, "application/json");

                    using (var response = await _httpClient.SendAsync(request).ConfigureAwait(false))
                    {
                        return response.IsSuccessStatusCode;
                    }
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"[Sync] SyncAmendmentAsync failed for LocalSeq {amendedEvent.LocalSeq}: {ex}");
                return false;
            }
        }

        /// <summary>True if the given LocalSeq has already been accepted by the
        /// backend (i.e. is at or behind the sync cursor). Used by Undo to decide
        /// whether an already-synced event needs a void PATCH in addition to the
        /// local tombstone.</summary>
        public bool IsAlreadySynced(long localSeq)
        {
            return localSeq <= _syncState.LastSyncedLocalSeq;
        }

        /// <summary>Voids an already-synced event by (matchId, sequence) so the
        /// backend excludes it from score, stats, and analytics — used when Undo
        /// targets an event that was already accepted by a previous sync. Mirrors
        /// SyncAmendmentAsync's PATCH mechanism exactly; does not touch
        /// LastSyncedLocalSeq or the pending-bytes counter, since this is a
        /// side-channel update outside the ordered batch pipeline.</summary>
        public async Task<bool> SyncUndoAsync(MatchEvent targetEvent)
        {
            if (targetEvent == null) return false;

            try
            {
                var payload = new JObject { ["status"] = "voided" };
                string url = $"{_apiBaseUrl}/events/match/{_matchId}/sequence/{targetEvent.LocalSeq}";

                using (var request = new HttpRequestMessage(new HttpMethod("PATCH"), url))
                {
                    request.Content = new StringContent(payload.ToString(), Encoding.UTF8, "application/json");

                    using (var response = await _httpClient.SendAsync(request).ConfigureAwait(false))
                    {
                        return response.IsSuccessStatusCode;
                    }
                }
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"[Sync] SyncUndoAsync failed for LocalSeq {targetEvent.LocalSeq}: {ex}");
                return false;
            }
        }

        private static long ComputeByteSize(MatchEvent evt)
        {
            return Encoding.UTF8.GetByteCount(evt.ToJsonLine()) + 1;
        }

        /// <summary>Recomputes pending bytes directly from the log and cursor —
        /// the source of truth — instead of trusting a hand-maintained running
        /// total. Safe to call whether or not events were appended mid-sync.</summary>
        private void RecalculatePendingBytes()
        {
            long total = 0;
            foreach (var evt in _log.ReplayLiveEvents())
            {
                if (evt.LocalSeq > _syncState.LastSyncedLocalSeq)
                    total += ComputeByteSize(evt);
            }

            lock (_bytesLock)
            {
                _pendingBytes = total;
            }
        }

        private async Task<SyncResult> RunSyncCycleAsync(bool isManual)
        {
            bool acquired = await _syncGate.WaitAsync(isManual ? TimeSpan.FromSeconds(30) : TimeSpan.Zero)
                .ConfigureAwait(false);

            if (!acquired)
            {
                // Auto-sync: another sync (manual or auto) is already running.
                // That sync's own end-of-cycle recheck (below) covers any bytes
                // that arrived after this trigger fired, so it's safe to just
                // no-op here rather than queue up a redundant attempt.
                //
                // Manual: a force-flush that couldn't get the gate within 30s
                // is a genuine problem worth surfacing rather than swallowing.
                return new SyncResult
                {
                    HadNewEvents = false,
                    Success = !isManual,
                    ErrorMessage = isManual ? "Timed out waiting for an in-progress sync to finish." : null
                };
            }

            bool needsFollowUpSync = false;
            var result = new SyncResult();

            try
            {
                var unsynced = _log.ReplayLiveEvents()
                    .Where(e => e.LocalSeq > _syncState.LastSyncedLocalSeq)
                    .OrderBy(e => e.LocalSeq)
                    .ToList();

                if (unsynced.Count == 0)
                {
                    result.HadNewEvents = false;
                    result.Success = true;
                    RaiseStatus(SyncStatus.Idle, 0, "Nothing to sync.");
                }
                else
                {
                    result.HadNewEvents = true;
                    result.EventCount = unsynced.Count;

                    var batches = EventBatchBuilder.BuildBatches(unsynced);
                    result.BatchCount = batches.Count;
                    RaiseStatus(SyncStatus.Syncing, unsynced.Count, $"Sending {batches.Count} batch(es).");

                    // No early "return result" here on purpose — every exit from this
                    // try block must fall through to the finally below, or the
                    // pending-bytes reconciliation and follow-up check never run.
                    foreach (var batch in batches)
                    {
                        bool ok = await SendBatchWithRetryAsync(batch).ConfigureAwait(false);
                        if (!ok)
                        {
                            result.Success = false;
                            result.ErrorMessage = $"Batch {batch.BatchId} failed after {MaxRetries} retries; will retry next cycle.";
                            RaiseStatus(SyncStatus.Error, unsynced.Count, result.ErrorMessage);
                            break; // stop; don't attempt later batches out of order
                        }
                    }

                    if (result.Success)
                        RaiseStatus(SyncStatus.Idle, 0, "All events synced.");
                }
            }
            finally
            {
                // Reconcile pending bytes from the log/cursor (self-healing —
                // covers anything appended while this cycle was running), then
                // decide whether a follow-up auto-sync is warranted before
                // releasing the gate. The follow-up itself is only SCHEDULED
                // after release (below), never invoked from inside this block,
                // to avoid re-entering _syncGate while it's still held.
                RecalculatePendingBytes();
                long remaining;
                lock (_bytesLock) { remaining = _pendingBytes; }

                if (!_shuttingDown && remaining >= AutoSyncThresholdBytes)
                    needsFollowUpSync = true;

                _syncGate.Release();
            }

            if (needsFollowUpSync)
            {
                // Fire-and-forget, deliberately outside the gate (already released
                // above) and outside this method's own call stack, so a chain of
                // "still over threshold" cycles can't recurse or hold this Task open.
                _ = Task.Run(async () =>
                {
                    try
                    {
                        await RunSyncCycleAsync(isManual: false).ConfigureAwait(false);
                    }
                    catch (Exception ex)
                    {
                        System.Diagnostics.Debug.WriteLine($"[Sync] Unhandled exception in follow-up auto-sync: {ex}");
                    }
                });
            }

            return result;
        }

        private async Task<bool> SendBatchWithRetryAsync(EventBatch batch)
        {
            for (int attempt = 0; attempt <= MaxRetries; attempt++)
            {
                try
                {
                    var (success, acceptedSequences) = await PostBatchAsync(batch).ConfigureAwait(false);

                    if (success)
                    {
                        AdvanceCursorIfContiguous(batch, acceptedSequences);
                        return true;
                    }
                }
                catch (HttpRequestException)
                {
                    // Network failure — transient, retry.
                }
                catch (TaskCanceledException)
                {
                    // Timeout — same treatment.
                }

                if (attempt < MaxRetries)
                {
                    RaiseStatus(SyncStatus.Retrying, 0, $"Retrying batch {batch.BatchId} (attempt {attempt + 2}/{MaxRetries + 1}).");
                    await Task.Delay(BackoffDelays[Math.Min(attempt, BackoffDelays.Length - 1)]).ConfigureAwait(false);
                }
            }

            return false;
        }

        /// <summary>POSTs one batch using the mapper to translate each local
        /// MatchEvent into the DB's Event shape, with matchId/sequence set
        /// authoritatively here (sequence = LocalSeq) rather than trusted from
        /// the mapper. Returns the set of accepted sequence numbers — which
        /// per the server's contract includes duplicates from a prior partial
        /// send, since those are idempotent no-ops, not failures.</summary>
        private async Task<(bool success, HashSet<long> acceptedSequences)> PostBatchAsync(EventBatch batch)
        {
            var eventsArray = new JArray();
            foreach (var evt in batch.Events)
            {
                JObject payload = _eventPayloadMapper(evt);
                payload["matchId"] = _matchId;
                payload["sequence"] = evt.LocalSeq;
                eventsArray.Add(payload);
            }

            var requestBody = new JObject
            {
                ["matchId"] = _matchId,
                ["batchId"] = batch.BatchId.ToString(),
                ["events"] = eventsArray
            };

            using (var content = new StringContent(requestBody.ToString(), Encoding.UTF8, "application/json"))
            using (var response = await _httpClient.PostAsync($"{_apiBaseUrl}/events/batch", content).ConfigureAwait(false))
            {
                string body = await response.Content.ReadAsStringAsync().ConfigureAwait(false);

                // The server returns 200 with an ACK body even on a partial
                // failure (some events accepted, some genuinely rejected) —
                // only a non-2xx means "nothing usable came back."
                if (!response.IsSuccessStatusCode)
                    return (false, null);

                var parsed = JObject.Parse(body);
                var acceptedSequences = new HashSet<long>(
                    (parsed["acceptedSequences"] as JArray ?? new JArray())
                        .Select(t => (long)t));

                return (true, acceptedSequences);
            }
        }

        /// <summary>Advances LastSyncedLocalSeq through the longest contiguous
        /// run of accepted sequence numbers starting right after the current
        /// cursor. If the server reported "failures" for some events (a
        /// genuine validation error, not a duplicate), those events will
        /// permanently block the cursor at that point until fixed — this is
        /// intentional: silently skipping past a hard failure would mean
        /// "syncing" while quietly dropping data.</summary>
        private void AdvanceCursorIfContiguous(EventBatch batch, HashSet<long> acceptedSequences)
        {
            var inOrder = batch.Events.OrderBy(e => e.LocalSeq).ToList();
            long newCursor = _syncState.LastSyncedLocalSeq;

            foreach (var evt in inOrder)
            {
                if (acceptedSequences != null && acceptedSequences.Contains(evt.LocalSeq))
                    newCursor = evt.LocalSeq;
                else
                    break; // stop at the first gap
            }

            if (newCursor != _syncState.LastSyncedLocalSeq)
            {
                _syncState.LastSyncedLocalSeq = newCursor;
                _syncState.Save();
            }
        }

        private void RaiseStatus(SyncStatus status, int pendingCount, string message)
        {
            StatusChanged?.Invoke(this, new SyncStatusChangedEventArgs
            {
                Status = status,
                PendingEventCount = pendingCount,
                Message = message
            });
        }

        public void Dispose()
        {
            _syncGate?.Dispose();
        }
    }
}