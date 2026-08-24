import { useNavigate } from 'react-router-dom';
import { useDashboardStats } from '../hooks/api/useDashboard';

const DashboardPage = () => {
  const navigate = useNavigate();
  
  // استدعاء البيانات من الباك إند
  const { data, isLoading, error } = useDashboardStats();

  // إحصائيات سريعة للداشبورد (مربوطة بالداتا الحقيقية دلوقتي)
  const stats = [
    { title: 'Total Matches', value: data?.totalMatches ?? '-', icon: '⚽', color: 'text-blue-400' },
    { title: 'Analyzed Players', value: data?.analyzedPlayers ?? '-', icon: '🏃', color: 'text-green-400' },
    { title: 'Active Tournaments', value: data?.activeTournaments ?? '-', icon: '🏆', color: 'text-yellow-400' },
    { title: 'System Status', value: 'Online', icon: '⚡', color: 'text-purple-400' },
  ];

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-white">System Overview</h1>
          <p className="text-sm text-gray-400 mt-1">Welcome back, ProStats Admin</p>
        </div>
        <button 
          onClick={() => navigate('/matches')}
          className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-md font-medium transition-colors border border-gray-600"
        >
          View All Matches
        </button>
      </header>

      {/* كروت الإحصائيات الأربعة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm flex items-center gap-4">
            <div className="text-4xl">{stat.icon}</div>
            <div>
              <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
              <h3 className={`text-2xl font-bold ${stat.color}`}>{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* قسم أحدث المباريات */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Recently Analyzed</h3>
          <div className="space-y-3">
            {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}
            {error && <p className="text-red-400 text-sm">Failed to load recent matches</p>}
            
            {!isLoading && (!data?.recentMatches || data.recentMatches.length === 0) && (
              <p className="text-gray-500 text-sm">No completed matches yet.</p>
            )}
            
            {data?.recentMatches?.map((match: any) => (
              <div key={match._id} className="flex justify-between items-center bg-gray-700/30 p-3 rounded hover:bg-gray-700/50 transition-colors">
                <div>
                  <h4 className="font-semibold text-white">
                    {match.homeTeamId?.name ?? 'Unknown'} vs {match.awayTeamId?.name ?? 'Unknown'}
                  </h4>
                  <span className="text-xs text-gray-400">{new Date(match.date).toLocaleDateString('en-GB')}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-green-400">
                    {match.score?.home ?? '-'} - {match.score?.away ?? '-'}
                  </span>
                  <button 
                    onClick={() => navigate(`/match/${match._id}`)}
                    className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded transition-colors"
                  >
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* قسم المهام السريعة */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => navigate('/matches')}
              className="p-4 bg-gray-700/50 border border-gray-600 rounded-lg hover:border-green-500 hover:bg-gray-700 transition-all text-left group"
            >
              <span className="block text-2xl mb-2">➕</span>
              <span className="text-white font-medium group-hover:text-green-400 transition-colors">Add New Match</span>
            </button>
            <button 
              onClick={() => navigate('/players')}
              className="p-4 bg-gray-700/50 border border-gray-600 rounded-lg hover:border-blue-500 hover:bg-gray-700 transition-all text-left group"
            >
              <span className="block text-2xl mb-2">🏃</span>
              <span className="text-white font-medium group-hover:text-blue-400 transition-colors">Manage Players</span>
            </button>
            <button 
              onClick={() => navigate('/tournaments')}
              className="p-4 bg-gray-700/50 border border-gray-600 rounded-lg hover:border-yellow-500 hover:bg-gray-700 transition-all text-left group"
            >
              <span className="block text-2xl mb-2">🏆</span>
              <span className="text-white font-medium group-hover:text-yellow-400 transition-colors">Tournaments</span>
            </button>
            <button 
              className="p-4 bg-gray-700/50 border border-gray-600 rounded-lg hover:border-purple-500 hover:bg-gray-700 transition-all text-left group"
            >
              <span className="block text-2xl mb-2">⚙️</span>
              <span className="text-white font-medium group-hover:text-purple-400 transition-colors">System Settings</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;