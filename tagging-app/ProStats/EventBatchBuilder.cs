using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
namespace ProStats
{
    /// <summary>
    /// One outgoing batch: a stable BatchId plus the ordered slice of events it
    /// carries. MinLocalSeq/MaxLocalSeq let SyncManager know exactly which
    /// contiguous range of the cursor this batch would advance on ACK.
    /// </summary>
    public class EventBatch
    {
        public Guid BatchId { get; set; } = Guid.NewGuid();
        public List<MatchEvent> Events { get; set; } = new List<MatchEvent>();
        public long MinLocalSeq => Events.Count > 0 ? Events.Min(e => e.LocalSeq) : 0;
        public long MaxLocalSeq => Events.Count > 0 ? Events.Max(e => e.LocalSeq) : 0;
    }
    /// <summary>
    /// Packs an ordered list of unsynced events into byte-capped batches.
    /// Caps each batch at 80KB (not the full 100KB) to leave headroom for
    /// JSON envelope overhead (BatchId, MatchId, array brackets) added by
    /// SyncManager when it wraps these events into the actual POST body.
    ///
    /// UNCHANGED as part of the byte-counter redesign — this is reused as-is
    /// by both the auto-sync and force-flush paths, since both ultimately
    /// call the same RunSyncCycleAsync in SyncManager.
    /// </summary>
    public static class EventBatchBuilder
    {
        private const int MaxBatchBytes = 80 * 1024;
        public static List<EventBatch> BuildBatches(IEnumerable<MatchEvent> orderedUnsyncedEvents)
        {
            var batches = new List<EventBatch>();
            var current = new EventBatch();
            int currentBytes = 0;
            foreach (var evt in orderedUnsyncedEvents)
            {
                int eventBytes = Encoding.UTF8.GetByteCount(evt.ToJsonLine()) + 1; // +1 for comma separator
                bool wouldOverflow = current.Events.Count > 0 && (currentBytes + eventBytes) > MaxBatchBytes;
                if (wouldOverflow)
                {
                    batches.Add(current);
                    current = new EventBatch();
                    currentBytes = 0;
                }
                current.Events.Add(evt);
                currentBytes += eventBytes;
            }
            if (current.Events.Count > 0)
                batches.Add(current);
            return batches;
        }
    }
}