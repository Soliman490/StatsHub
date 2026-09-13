using Newtonsoft.Json.Linq;
using System.Collections.Generic;

namespace ProStats
{
    /// <summary>
    /// Maps a local MatchEvent (PlayerInfo string + Action string like
    /// "Shot (Goal) - Right Foot") into the JSON shape the DB's Event schema
    /// expects (eventType, success, half, minute, second, videoTime, location,
    /// normalizedLocation, attributes).
    ///
    /// This is a pure, stateless extraction of the logic formerly inside
    /// Form1.ParseEventAction and its TryParse* helpers. The output is
    /// byte-for-byte identical to what the old SendEventsToApi built per
    /// event, minus matchId and sequence — those are added by SyncManager.
    /// </summary>
    public class EventPayloadMapper
    {
        private static class EventActions
        {
            public const string PassSuccess = "Pass Success";
            public const string PassFailed = "Pass Failed";
            public const string ReceiveSuccess = "Receive Success";
            public const string ReceiveFailed = "Receive Failed";
            public const string RecoverySuccess = "Recovery Success";
            public const string RecoveryFailed = "Recovery Failed";
            public const string LongPassSuccess = "Long Pass Success";
            public const string LongPassFailed = "Long Pass Failed";
            public const string CrossSuccess = "Cross Success";
            public const string CrossFailed = "Cross Failed";
            public const string ThrowInSuccess = "Throw-in Success";
            public const string ThrowInFailed = "Throw-in Failed";
            public const string AerialWon = "Aerial Won";
            public const string AerialLost = "Aerial Lost";
            public const string InterceptionWon = "Interception Won";
            public const string InterceptionClear = "Interception Clear";
            public const string TackleWon = "Tackle Won";
            public const string TackleFailed = "Tackle Failed";
            public const string TackleClear = "Tackle Clear";
            public const string Clearance = "Clearance";
            public const string BlockedShot = "Blocked Shot";
            public const string PenaltyConceded = "Penalty Conceded";
            public const string PenaltyAwarded = "Penalty Awarded";
            public const string PenaltyAwardedHandball = "Penalty Awarded (Handball)";
            public const string FoulCommitted = "Foul Committed";
            public const string FoulWon = "Foul Won";
            public const string Handball = "Handball";
            public const string DribbleSuccess = "Dribble Success";
            public const string DribbleFailed = "Dribble Failed";
            public const string BallLost = "Ball Lost";
            public const string SideLine = "Side Line";
            public const string FreeKick = "Free Kick";
            public const string Corner = "Corner";
            public const string GoalKick = "Goal Kick";
            public const string Offside = "Offside";
            public const string PenaltyGoal = "Penalty Goal";
            public const string PenaltySaved = "Penalty Saved";
            public const string PenaltyMissed = "Penalty Missed";
            public const string OwnGoal = "Own Goal";
            public const string KeyPass = "Key Pass";
            public const string EndOfFirstHalf = "End of First Half";
            public const string StartOfSecondHalf = "Start of Second Half";
        }

        private static readonly Dictionary<string, (string EventType, bool? Success)> ExactEventActionMap =
            new Dictionary<string, (string EventType, bool? Success)>
            {
                { EventActions.PassSuccess, ("Pass", true) },
                { EventActions.PassFailed, ("Pass", false) },
                { EventActions.ReceiveSuccess, ("Receive", true) },
                { EventActions.ReceiveFailed, ("Receive", false) },
                { EventActions.RecoverySuccess, ("Recovery", true) },
                { EventActions.RecoveryFailed, ("Recovery", false) },
                { EventActions.LongPassSuccess, ("LongPass", true) },
                { EventActions.LongPassFailed, ("LongPass", false) },
                { EventActions.CrossSuccess, ("Cross", true) },
                { EventActions.CrossFailed, ("Cross", false) },
                { EventActions.ThrowInSuccess, ("ThrowIn", true) },
                { EventActions.ThrowInFailed, ("ThrowIn", false) },
                { EventActions.AerialWon, ("Aerial", true) },
                { EventActions.AerialLost, ("Aerial", false) },
                { EventActions.InterceptionWon, ("Interception", true) },
                { EventActions.InterceptionClear, ("Interception", true) },
                { EventActions.TackleWon, ("Tackle", true) },
                { EventActions.TackleFailed, ("Tackle", false) },
                { EventActions.TackleClear, ("Tackle", true) },
                { EventActions.Clearance, ("Clearance", null) },
                { EventActions.BlockedShot, ("BlockedShot", null) },
                { EventActions.PenaltyConceded, ("Foul", false) },
                { EventActions.PenaltyAwarded, ("Foul", true) },
                { EventActions.PenaltyAwardedHandball, ("Handball", true) },
                { EventActions.FoulCommitted, ("Foul", false) },
                { EventActions.FoulWon, ("Foul", true) },
                { EventActions.Handball, ("Handball", null) },
                { EventActions.DribbleSuccess, ("Dribble", true) },
                { EventActions.DribbleFailed, ("Dribble", false) },
                { EventActions.FreeKick, ("FreeKick", null) },
                { EventActions.Corner, ("Corner", null) },
                { EventActions.GoalKick, ("GoalKick", null) },
                { EventActions.Offside, ("Offside", null) },
                { EventActions.OwnGoal, ("OwnGoal", null) },
                { EventActions.EndOfFirstHalf, ("HalfMarker", null) },
                { EventActions.StartOfSecondHalf, ("HalfMarker", null) },
                { EventActions.BallLost, ("BallLost", null) },
                { EventActions.SideLine, ("SideLine", null) },
                { EventActions.PenaltyGoal, ("Penalty", true) },
                { EventActions.PenaltySaved, ("Penalty", false) },
                { EventActions.PenaltyMissed, ("Penalty", false) },
            };

        public JObject Map(MatchEvent evt)
        {
            var (eventType, success, attributes) = ParseEventAction(evt.Action);

            if (evt.IsAssist)
                attributes["assist"] = true;

            var payload = new JObject
            {
                ["eventType"] = eventType,
                ["success"] = success,
                ["half"] = evt.Half,
                ["minute"] = (int)evt.EventTime.TotalMinutes,
                ["second"] = evt.EventTime.Seconds,
                ["videoTime"] = evt.EventTime.TotalSeconds,
                ["location"] = new JObject
                {
                    ["x"] = evt.X,
                    ["y"] = evt.Y
                },
                ["normalizedLocation"] = new JObject
                {
                    ["x"] = evt.X,
                    ["y"] = evt.Y
                },
                ["attributes"] = attributes ?? new JObject()
            };

            if (!string.IsNullOrEmpty(evt.PlayerId))
                payload["playerId"] = evt.PlayerId;
            if (!string.IsNullOrEmpty(evt.TeamId))
                payload["teamId"] = evt.TeamId;

            return payload;
        }

        private static (string eventType, bool? success, JObject attributes) ParseEventAction(string action)
        {
            if (action == EventActions.KeyPass)
            {
                var keyPassAttributes = new JObject { ["keyPass"] = true };
                return ("Pass", true, keyPassAttributes);
            }

            if (ExactEventActionMap.TryGetValue(action, out var mapped))
            {
                return (mapped.EventType, mapped.Success, new JObject());
            }

            if (TryParseShotAction(action, out var shotEventType, out var shotSuccess, out var shotAttributes))
            {
                return (shotEventType, shotSuccess, shotAttributes);
            }

            if (TryParseCardAction(action, out var cardEventType, out var cardSuccess, out var cardAttributes))
            {
                return (cardEventType, cardSuccess, cardAttributes);
            }

            if (TryParseSubstitutionAction(action, out var subEventType, out var subSuccess, out var subAttributes))
            {
                return (subEventType, subSuccess, subAttributes);
            }

            return (action, null, new JObject());
        }

        private static bool TryParseShotAction(string action, out string eventType, out bool? success, out JObject attributes)
        {
            eventType = null;
            success = null;
            attributes = new JObject();

            if (!action.StartsWith("Shot ("))
            {
                return false;
            }

            int startParen = action.IndexOf('(') + 1;
            int endParen = action.IndexOf(')');
            string outcome = action.Substring(startParen, endParen - startParen);

            string foot = "";
            int dashIndex = action.IndexOf('-');
            if (dashIndex >= 0)
            {
                foot = action.Substring(dashIndex + 1).Trim();
            }

            attributes["outcome"] = outcome;
            attributes["foot"] = foot;

            eventType = "Shot";
            success = outcome == "Goal" ? (bool?)true : false;
            return true;
        }

        private static bool TryParseCardAction(string action, out string eventType, out bool? success, out JObject attributes)
        {
            eventType = null;
            success = null;
            attributes = new JObject();

            if (!action.Contains("Card ("))
            {
                return false;
            }

            string cardType = action.StartsWith("Yellow") ? "Yellow" : "Red";
            int startParen = action.IndexOf('(') + 1;
            int endParen = action.IndexOf(')');
            string reason = action.Substring(startParen, endParen - startParen);

            attributes["cardType"] = cardType;
            attributes["reason"] = reason;

            eventType = "Card";
            success = null;
            return true;
        }

        private static bool TryParseSubstitutionAction(string action, out string eventType, out bool? success, out JObject attributes)
        {
            eventType = null;
            success = null;
            attributes = new JObject();

            if (!action.StartsWith("Substituted"))
            {
                return false;
            }

            attributes["direction"] = action.StartsWith("Substituted Out") ? "Out" : "In";

            eventType = "Substitution";
            success = null;
            return true;
        }
    }
}