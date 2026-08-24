import { useParams, useNavigate } from 'react-router-dom';
import { usePlayer, usePlayerAdvancedStats } from '../hooks/api/usePlayers';
import { useTeams } from '../hooks/api/useTeams';

const PlayerDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: player, isLoading: playerLoading } = usePlayer(id);
  const { data: stats, isLoading: statsLoading } = usePlayerAdvancedStats(id);
  const { data: teams } = useTeams();

  const getTeamName = (teamId: string | any) => {
    if (!teamId || !teams) return 'Unknown';
    const team = teams.find((t) => t._id === (typeof teamId === 'object' ? teamId._id : teamId));
    return team?.name || 'Unknown';
  };

  if (playerLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl text-gray-400">Player not found</h2>
        <button
          onClick={() => navigate('/players')}
          className="mt-4 text-green-400 hover:text-green-300 underline"
        >
          Back to Players
        </button>
      </div>
    );
  }

  const isProcessing = stats?.status === 'processing';
  const statsData = stats?.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/players')}
          className="text-gray-400 hover:text-white flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Players
        </button>
      </div>

      {/* Player Info Card */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 bg-gray-700 rounded-full flex items-center justify-center text-3xl font-bold text-gray-400">
            {player.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white">{player.name}</h1>
            <div className="flex flex-wrap gap-4 mt-3 text-gray-400">
              <span className="bg-gray-700 px-3 py-1 rounded-full text-sm">
                {player.primaryPosition}
              </span>
              <span className="bg-gray-700 px-3 py-1 rounded-full text-sm">
                {player.preferredFoot} foot
              </span>
              {player.height && (
                <span className="bg-gray-700 px-3 py-1 rounded-full text-sm">
                  {player.height} cm
                </span>
              )}
              {player.primaryTeamId && (
                <span className="bg-green-900/50 text-green-400 px-3 py-1 rounded-full text-sm">
                  {getTeamName(player.primaryTeamId)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Advanced Statistics</h2>
          {isProcessing && (
            <div className="flex items-center gap-2 text-yellow-400">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-400"></div>
              <span className="text-sm">Calculating stats... (auto-refreshing)</span>
            </div>
          )}
          {stats?.status === 'ready' && (
            <span className="text-green-400 text-sm flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Live
            </span>
          )}
        </div>

        {statsLoading && !statsData ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
          </div>
        ) : isProcessing ? (
          <div className="text-center py-10">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <p className="text-gray-400">{stats?.message || 'Stats are being calculated...'}</p>
            {stats?.matchId && (
              <p className="text-gray-500 text-sm mt-2">Match ID: {stats.matchId}</p>
            )}
          </div>
        ) : stats?.status === 'error' ? (
          <div className="text-center py-10 text-red-400">
            <p>Failed to load statistics</p>
            <p className="text-sm text-gray-500 mt-1">{stats.message}</p>
          </div>
        ) : statsData ? (
          <div className="space-y-6">
            {/* Rating */}
            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className={`text-5xl font-bold ${
                  statsData.rating >= 7 ? 'text-green-400' : 
                  statsData.rating >= 5 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {statsData.rating}
                </div>
                <div className="text-gray-400 text-sm mt-1">Match Rating</div>
              </div>
            </div>

            {/* Key Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Goals" value={statsData.goals} />
              <StatCard label="xG" value={statsData.xG.toFixed(2)} />
              <StatCard label="Assists" value={statsData.assists} />
              <StatCard label="xA" value={statsData.xA.toFixed(2)} />
              <StatCard label="Shots" value={statsData.shots} />
              <StatCard label="On Target" value={statsData.shotsOnTarget} />
              <StatCard label="Passes" value={statsData.passes} />
              <StatCard label="Pass %" value={`${(statsData.passAccuracy * 100).toFixed(0)}%`} />
              <StatCard label="Key Passes" value={statsData.keyPasses} />
              <StatCard label="Duels Won" value={statsData.duelsWon} />
              <StatCard label="Tackles" value={statsData.tackles} />
              <StatCard label="Interceptions" value={statsData.interceptions} />
            </div>

            {/* Cards */}
            {(statsData.yellowCards > 0 || statsData.redCards > 0) && (
              <div className="flex gap-4 justify-center">
                {statsData.yellowCards > 0 && (
                  <div className="flex items-center gap-2 bg-yellow-900/30 px-4 py-2 rounded-lg">
                    <div className="w-4 h-6 bg-yellow-400 rounded"></div>
                    <span className="text-yellow-400">× {statsData.yellowCards}</span>
                  </div>
                )}
                {statsData.redCards > 0 && (
                  <div className="flex items-center gap-2 bg-red-900/30 px-4 py-2 rounded-lg">
                    <div className="w-4 h-6 bg-red-500 rounded"></div>
                    <span className="text-red-400">× {statsData.redCards}</span>
                  </div>
                )}
              </div>
            )}

            {/* Heatmap */}
            {statsData.heatmap && statsData.heatmap.grid && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-white mb-4">Position Heatmap</h3>
                <div className="bg-gray-900 rounded-lg p-4 inline-block">
                  <HeatmapGrid grid={statsData.heatmap.grid} />
                </div>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
                  <span>Max Intensity: {statsData.heatmap.maxIntensity}</span>
                  <span>Total Touches: {statsData.heatmap.totalTouches}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-10 text-gray-400">
            <p>No statistics available yet.</p>
            <p className="text-sm mt-1">Process a match to generate advanced stats.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Sub-components ───

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-gray-700/50 rounded-lg p-4 text-center">
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-gray-400 mt-1 uppercase tracking-wide">{label}</div>
    </div>
  );
}

function HeatmapGrid({ grid }: { grid: number[][] }) {
  const maxVal = Math.max(...grid.flat());

  return (
    <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${grid[0]?.length || 10}, 1fr)` }}>
      {grid.flat().map((val, i) => {
        const intensity = maxVal > 0 ? val / maxVal : 0;
        const opacity = Math.max(0.1, intensity);
        return (
          <div
            key={i}
            className="w-6 h-6 rounded-sm transition-colors"
            style={{
              backgroundColor: `rgba(34, 197, 94, ${opacity})`,
            }}
            title={`Intensity: ${val.toFixed(1)}`}
          />
        );
      })}
    </div>
  );
}

export default PlayerDetailsPage;