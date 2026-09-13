using System;
using Newtonsoft.Json;
namespace ProStats
{
    /// <summary>
    /// UNCHANGED as part of the byte-counter redesign.
    /// </summary>
    public enum EventRecordType
    {
        Event,
        Tombstone,
        Amendment
    }
    public class MatchEvent
    {
        public Guid EventId { get; set; } = Guid.NewGuid();
        public long LocalSeq { get; set; }
        public EventRecordType RecordType { get; set; } = EventRecordType.Event;
        public Guid? TargetEventId { get; set; }
        public TimeSpan EventTime { get; set; }
        public string Time { get; set; }
        public string PlayerInfo { get; set; }
        public string Action { get; set; }
        public double X { get; set; }
        public double Y { get; set; }
        public int Half { get; set; }
        public bool IsAssist { get; set; } = false;
        public string PlayerId { get; set; }
        public string TeamId { get; set; }
        public override string ToString()
        {
            if (RecordType == EventRecordType.Tombstone)
                return $"[UNDO] targets {TargetEventId}";
            return $"[{Time}] | {PlayerInfo} | {Action}";
        }
        public string ToJsonLine()
        {
            return JsonConvert.SerializeObject(this, Formatting.None);
        }
        public static MatchEvent FromJsonLine(string line)
        {
            return JsonConvert.DeserializeObject<MatchEvent>(line);
        }
        public static MatchEvent CreateTombstone(Guid targetEventId)
        {
            return new MatchEvent
            {
                RecordType = EventRecordType.Tombstone,
                TargetEventId = targetEventId
            };
        }

        public static MatchEvent CreateAmendment(Guid targetEventId, bool isAssist, string action)
        {
            return new MatchEvent
            {
                RecordType = EventRecordType.Amendment,
                TargetEventId = targetEventId,
                IsAssist = isAssist,
                Action = action
            };
        }
    }
}