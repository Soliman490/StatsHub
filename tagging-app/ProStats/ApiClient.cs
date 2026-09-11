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

        // ==================== RETRY HELPER ====================
        // Generic retry wrapper for transient failures on non-event API calls.
        // Retries on: HTTP 5xx, HttpRequestException, TaskCanceledException.
        // Never retries HTTP 4xx (treated as non-transient / caller error).
        // NOTE: this is intentionally separate from SyncManager's own retry
        // logic for match events — do not reuse it for event sync (see the
        // comment above SendEventsBatchAsync below).
        private static readonly TimeSpan[] RetryDelays =
        {
            TimeSpan.FromMilliseconds(500),
            TimeSpan.FromSeconds(1),
            TimeSpan.FromSeconds(2),
        };

        private async Task<HttpResponseMessage> SendWithRetryAsync(
            Func<Task<HttpResponseMessage>> sendFunc, int maxRetries = 3)
        {
            for (int attempt = 0; attempt <= maxRetries; attempt++)
            {
                try
                {
                    var response = await sendFunc().ConfigureAwait(false);

                    bool isRetryableStatus = (int)response.StatusCode >= 500;
                    if (!isRetryableStatus || attempt == maxRetries)
                        return response; // success, non-retryable (4xx), or attempts exhausted

                    response.Dispose(); // discard this failed attempt before retrying
                }
                catch (Exception ex) when ((ex is HttpRequestException || ex is TaskCanceledException)
                                             && attempt < maxRetries)
                {
                    // transient network/timeout failure — fall through to backoff and retry
                }

                await Task.Delay(RetryDelays[Math.Min(attempt, RetryDelays.Length - 1)]).ConfigureAwait(false);
            }

            // Unreachable in practice: the loop always returns on the final attempt,
            // or an uncaught HttpRequestException/TaskCanceledException on the final
            // attempt propagates naturally before this line is reached.
            throw new InvalidOperationException("Retry loop exited without returning or throwing.");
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
            var response = await SendWithRetryAsync(() => _httpClient.GetAsync($"{_baseUrl}/matches?status=scheduled"));
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiMatch>>(json) ?? new List<ApiMatch>();
        }

        public async Task<ApiMatch> GetMatchAsync(string matchId)
        {
            var response = await SendWithRetryAsync(() => _httpClient.GetAsync($"{_baseUrl}/matches/{matchId}"));
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<ApiMatch>(json);
        }

        // ==================== SQUADS ====================
        public async Task<List<ApiMatchSquad>> GetMatchSquadsAsync(string matchId)
        {
            var response = await SendWithRetryAsync(() => _httpClient.GetAsync($"{_baseUrl}/matchsquads?matchId={matchId}"));
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiMatchSquad>>(json) ?? new List<ApiMatchSquad>();
        }

        // Retry is safe here for duplicate/row-level concerns: the backend's
        // /matchsquads/bulk deletes stale entries then upserts by (matchId,
        // playerId), and MatchSquad has a unique index on (matchId, playerId),
        // so re-applying the same request never creates duplicate rows.
        // Residual risk (accepted, low-probability): if a request times out
        // after the server actually applied it, and a newer legitimate write
        // for the same match lands before the stale request is retried, the
        // retry can overwrite that newer state (a lost update, not a
        // duplicate) — there is no version/precondition check server-side.
        // Also note: the backend currently maps its own transient failures
        // (e.g. a DB error inside deleteMany/bulkWrite) to HTTP 400, not 5xx,
        // so this client-side retry will NOT trigger for those specific
        // backend-side transient errors — only for 5xx/network/timeout cases.
        public async Task<List<ApiMatchSquad>> SaveMatchSquadsAsync(SaveSquadRequest request)
        {
            var json = JsonConvert.SerializeObject(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            var response = await SendWithRetryAsync(() => _httpClient.PostAsync($"{_baseUrl}/matchsquads/bulk", content));
            response.EnsureSuccessStatusCode();
            var responseJson = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiMatchSquad>>(responseJson) ?? new List<ApiMatchSquad>();
        }

        // ==================== PLAYERS ====================
        public async Task<List<ApiPlayer>> GetTeamPlayersAsync(string teamId)
        {
            var response = await SendWithRetryAsync(() => _httpClient.GetAsync($"{_baseUrl}/players/team/{teamId}"));
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<List<ApiPlayer>>(json) ?? new List<ApiPlayer>();
        }

        public async Task<ApiPlayer> GetPlayerAsync(string playerId)
        {
            var response = await SendWithRetryAsync(() => _httpClient.GetAsync($"{_baseUrl}/players/{playerId}"));
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<ApiPlayer>(json);
        }

        // ==================== EVENTS ====================
        // Event synchronization owns its own retry mechanism in SyncManager
        // (backoff, batch idempotency via acceptedSequences, cursor
        // advancement). Do NOT wrap this method in SendWithRetryAsync — doing
        // so would nest a second retry loop underneath SyncManager's, which
        // already retries the same /events/batch call, causing compounded
        // attempts/delays for a single logical batch.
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
            var response = await SendWithRetryAsync(() => _httpClient.GetAsync($"{_baseUrl}/teams/{teamId}"));
            response.EnsureSuccessStatusCode();
            var json = await response.Content.ReadAsStringAsync();
            return JsonConvert.DeserializeObject<ApiTeam>(json);
        }
    }
}