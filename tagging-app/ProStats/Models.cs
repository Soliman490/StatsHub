using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace ProStats
{
    // ==================== MATCH ====================
    public class ApiMatch
    {
        [JsonProperty("_id")]
        public string Id { get; set; }

        [JsonProperty("competitionId")]
        public object CompetitionId { get; set; }

        [JsonProperty("seasonId")]
        public object SeasonId { get; set; }

        [JsonProperty("stadiumId")]
        public object StadiumId { get; set; }

        [JsonProperty("homeTeamId")]
        public ApiTeam HomeTeam { get; set; }

        [JsonProperty("awayTeamId")]
        public ApiTeam AwayTeam { get; set; }

        [JsonProperty("date")]
        public DateTime Date { get; set; }

        [JsonProperty("matchday")]
        public int Matchday { get; set; }

        [JsonProperty("status")]
        public string Status { get; set; }

        [JsonProperty("score")]
        public ApiScore Score { get; set; }

        [JsonProperty("processingStatus")]
        public string ProcessingStatus { get; set; }
    }

    public class ApiScore
    {
        [JsonProperty("home")]
        public int Home { get; set; }

        [JsonProperty("away")]
        public int Away { get; set; }
    }

    // ==================== TEAM ====================
    public class ApiTeam
    {
        [JsonProperty("_id")]
        public string Id { get; set; }

        [JsonProperty("name")]
        public string Name { get; set; }

        [JsonProperty("shortName")]
        public string ShortName { get; set; }

        [JsonProperty("code")]
        public string Code { get; set; }

        [JsonProperty("logo")]
        public string Logo { get; set; }
    }

    // ==================== PLAYER ====================
    public class ApiPlayer
    {
        [JsonProperty("_id")]
        public string Id { get; set; }

        [JsonProperty("name")]
        public string Name { get; set; }

        [JsonProperty("primaryPosition")]
        public string PrimaryPosition { get; set; }

        [JsonProperty("preferredFoot")]
        public string PreferredFoot { get; set; }

        [JsonProperty("nationalityId")]
        public ApiCountry Nationality { get; set; }

        [JsonProperty("imageUrl")]
        public string ImageUrl { get; set; }

        [JsonProperty("height")]
        public int? Height { get; set; }

        [JsonProperty("weight")]
        public int? Weight { get; set; }
    }

    // ==================== COUNTRY ====================
    public class ApiCountry
    {
        [JsonProperty("_id")]
        public string Id { get; set; }

        [JsonProperty("name")]
        public string Name { get; set; }

        [JsonProperty("code")]
        public string Code { get; set; }
    }

    // ==================== MATCH SQUAD ====================
    public class ApiMatchSquad
    {
        [JsonProperty("_id")]
        public string Id { get; set; }

        [JsonProperty("matchId")]
        public string MatchId { get; set; }

        // API returns populated team object under "teamId" key
        [JsonProperty("teamId")]
        public ApiTeam Team { get; set; }

        [JsonIgnore]
        public string TeamId => Team?.Id;

        // API returns populated player object under "playerId" key
        [JsonProperty("playerId")]
        public ApiPlayer Player { get; set; }

        [JsonIgnore]
        public string PlayerId => Player?.Id;

        [JsonProperty("shirtNumber")]
        public int ShirtNumber { get; set; }

        [JsonProperty("position")]
        public string Position { get; set; }

        [JsonProperty("isStarting")]
        public bool IsStarting { get; set; }
    }

    // ==================== SQUAD SAVE REQUEST ====================
    public class SquadEntry
    {
        [JsonProperty("playerId")]
        public string PlayerId { get; set; }

        [JsonProperty("teamId")]
        public string TeamId { get; set; }

        [JsonProperty("shirtNumber")]
        public int ShirtNumber { get; set; }

        [JsonProperty("position")]
        public string Position { get; set; }

        [JsonProperty("isStarting")]
        public bool IsStarting { get; set; }
    }

    public class SaveSquadRequest
    {
        [JsonProperty("matchId")]
        public string MatchId { get; set; }

        [JsonProperty("teamIds")]
        public List<string> TeamIds { get; set; }

        [JsonProperty("entries")]
        public List<SquadEntry> Entries { get; set; }
    }

    // ==================== EVENTS ====================
    public class ApiLocation
    {
        [JsonProperty("x")]
        public double X { get; set; }

        [JsonProperty("y")]
        public double Y { get; set; }
    }

    public class ApiEvent
    {
        [JsonProperty("matchId")]
        public string MatchId { get; set; }

        [JsonProperty("teamId")]
        public string TeamId { get; set; }

        [JsonProperty("playerId")]
        public string PlayerId { get; set; }

        [JsonProperty("eventType")]
        public string EventType { get; set; }

        [JsonProperty("success")]
        public bool? Success { get; set; }

        [JsonProperty("half")]
        public int Half { get; set; }

        [JsonProperty("minute")]
        public int Minute { get; set; }

        [JsonProperty("second")]
        public int Second { get; set; }

        [JsonProperty("videoTime")]
        public double VideoTime { get; set; }

        [JsonProperty("sequence")]
        public int Sequence { get; set; }

        [JsonProperty("location")]
        public ApiLocation Location { get; set; }

        [JsonProperty("attributes")]
        public Dictionary<string, object> Attributes { get; set; }
    }

    public class BatchEventsRequest
    {
        [JsonProperty("matchId")]
        public string MatchId { get; set; }

        [JsonProperty("half")]
        public int Half { get; set; }

        [JsonProperty("events")]
        public List<ApiEvent> Events { get; set; }
    }

    // ==================== API RESPONSE WRAPPERS ====================
    public class ApiResponse<T>
    {
        [JsonProperty("data")]
        public T Data { get; set; }

        [JsonProperty("message")]
        public string Message { get; set; }
    }
}