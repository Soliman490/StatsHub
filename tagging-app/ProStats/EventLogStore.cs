using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace ProStats
{
    /// <summary>
    /// Durable, append-only local log of match events, one JSON object per line.
    /// UNCHANGED as part of the byte-counter redesign.
    /// </summary>
    public class EventLogStore
    {
        private string _logFilePath;
        private long _lastSeq;
        private readonly object _lock = new object();

        public string CurrentLogFilePath => _logFilePath;
        public long LastAssignedSeq => _lastSeq;

        private static string LogFolder()
        {
            string folder = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                "ProStats_Backups");
            Directory.CreateDirectory(folder);
            return folder;
        }

        public void InitializeForMatch(string matchId)
        {
            lock (_lock)
            {
                _logFilePath = Path.Combine(LogFolder(), $"match_{matchId}.jsonl");

                if (!File.Exists(_logFilePath))
                {
                    File.Create(_logFilePath).Dispose();
                    _lastSeq = 0;
                    return;
                }

                var existing = ReadAllRecords();
                _lastSeq = existing.Count > 0 ? existing.Max(e => e.LocalSeq) : 0;
            }
        }

        public MatchEvent Append(MatchEvent record)
        {
            lock (_lock)
            {
                if (_logFilePath == null)
                    throw new InvalidOperationException("EventLogStore.InitializeForMatch must be called before Append.");

                if (record.EventId == Guid.Empty)
                    record.EventId = Guid.NewGuid();

                _lastSeq += 1;
                record.LocalSeq = _lastSeq;

                using (var stream = new FileStream(_logFilePath, FileMode.Append, FileAccess.Write, FileShare.Read))
                using (var writer = new StreamWriter(stream))
                {
                    writer.WriteLine(record.ToJsonLine());
                }

                return record;
            }
        }

        public MatchEvent AppendTombstone(Guid targetEventId)
        {
            return Append(MatchEvent.CreateTombstone(targetEventId));
        }

        public List<MatchEvent> ReadAllRecords()
        {
            lock (_lock)
            {
                var results = new List<MatchEvent>();
                if (_logFilePath == null || !File.Exists(_logFilePath))
                    return results;

                foreach (var line in File.ReadLines(_logFilePath))
                {
                    if (string.IsNullOrWhiteSpace(line)) continue;
                    try
                    {
                        var evt = MatchEvent.FromJsonLine(line);
                        if (evt != null) results.Add(evt);
                    }
                    catch (Newtonsoft.Json.JsonException)
                    {
                        // Torn/partial line from an interrupted write — expected
                        // only at end-of-file after a crash. Skip and continue.
                    }
                }
                return results;
            }
        }

        public List<MatchEvent> ReplayLiveEvents()
        {
            var all = ReadAllRecords();
            var tombstoned = new HashSet<Guid>(
                all.Where(r => r.RecordType == EventRecordType.Tombstone && r.TargetEventId.HasValue)
                   .Select(r => r.TargetEventId.Value));

            var amendments = all
                .Where(r => r.RecordType == EventRecordType.Amendment && r.TargetEventId.HasValue)
                .GroupBy(r => r.TargetEventId.Value)
                .ToDictionary(g => g.Key, g => g.OrderBy(r => r.LocalSeq).Last());

                        // Chronological order (Half, then EventTime) — LocalSeq is a sync/
            // idempotency concern only, and must NOT determine display/replay
            // order once historical (Focus-based) insertion can produce events
            // whose LocalSeq is higher than an earlier-in-time neighbor's.
            var events = all
                .Where(r => r.RecordType == EventRecordType.Event && !tombstoned.Contains(r.EventId))
                .OrderBy(r => r.Half)
                .ThenBy(r => r.EventTime)
                .ThenBy(r => r.LocalSeq)
                .ToList();

            foreach (var evt in events)
            {
                if (amendments.TryGetValue(evt.EventId, out var amendment))
                {
                    evt.IsAssist = amendment.IsAssist;
                    if (!string.IsNullOrEmpty(amendment.Action))
                        evt.Action = amendment.Action;
                }
            }

            return events;
        }
    }
}