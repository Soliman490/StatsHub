using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;

namespace ProStats
{
    public class ApiClient
    {
        private readonly HttpClient _httpClient;
        private readonly string _baseUrl;

        public ApiClient(string baseUrl = "http://localhost:5000/api")
        {
            _baseUrl = baseUrl.TrimEnd('/');
            _httpClient = new HttpClient();
            _httpClient.Timeout = TimeSpan.FromSeconds(60);
        }

        public void SetAuthorizationToken(string token)
        {
            _httpClient.DefaultRequestHeaders.Authorization =
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);
        }

        public void SetTimeout(int seconds)
        {
            _httpClient.Timeout = TimeSpan.FromSeconds(seconds);
        }

        // ==================== HEALTH / CONNECTION ====================
        public async Task<bool> TestConnectionAsync()
        {
            try
            {
                var response = await _httpClient.GetAsync($"{_baseUrl}/matches");
                return response.IsSuccessStatusCode;
            }
            catch
            {
                return false;
            }
        }

        // ==================== MATCHES ====================
        public async Task<List<ApiMatch>> GetScheduledMatchesAsync()
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/matches?status=scheduled");
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiMatch>>(json) ?? new List<ApiMatch>();
        }

        public async Task<ApiMatch> GetMatchAsync(string matchId)
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/matches/{matchId}");
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<ApiMatch>(json);
        }

        // ==================== SQUADS ====================
        public async Task<List<ApiMatchSquad>> GetMatchSquadsAsync(string matchId)
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/matchsquads?matchId={matchId}");
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiMatchSquad>>(json) ?? new List<ApiMatchSquad>();
        }

        public async Task<List<ApiMatchSquad>> SaveMatchSquadsAsync(SaveSquadRequest request)
        {
            var json = JsonConvert.SerializeObject(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync($"{_baseUrl}/matchsquads/bulk", content);
            response.EnsureSuccessStatusCode();
            var responseJson = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiMatchSquad>>(responseJson) ?? new List<ApiMatchSquad>();
        }

        // ==================== PLAYERS ====================
        public async Task<List<ApiPlayer>> GetTeamPlayersAsync(string teamId)
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/players/team/{teamId}");
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiPlayer>>(json) ?? new List<ApiPlayer>();
        }

        public async Task<ApiPlayer> GetPlayerAsync(string playerId)
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/players/{playerId}");
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<ApiPlayer>(json);
        }

        // ==================== EVENTS ====================
        public async Task<bool> SendEventsBatchAsync(BatchEventsRequest request)
        {
            var json = JsonConvert.SerializeObject(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync($"{_baseUrl}/events/batch", content);
            return response.IsSuccessStatusCode;
        }

        // ==================== TEAMS ====================
        public async Task<ApiTeam> GetTeamAsync(string teamId)
        {
            var response = await _httpClient.GetAsync($"{_baseUrl}/teams/{teamId}");
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<ApiTeam>(json);
        }
    }
}