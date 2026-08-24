import { useParams } from 'react-router-dom';
import { useManager, useManagerMatches } from '../hooks/api/useManagers';
import { BackButton } from '../components/ui';
import Table from '../components/ui/Table/Table';

const CoachDetailsPage = () => {
  const { coachId } = useParams<{ coachId: string }>();

  const { data: coach, isLoading: coachLoading } = useManager(coachId);
  const { data: matches, isLoading: matchesLoading } = useManagerMatches(coachId);

  if (coachLoading) {
    return <div className="text-gray-400 text-center py-10">Loading coach...</div>;
  }

  if (!coach) {
    return (
      <div className="text-center py-10 space-y-4">
        <p className="text-red-400">Coach not found.</p>
        <BackButton to="/coaches" label="Back to Coaches" />
      </div>
    );
  }

  const team = typeof coach.currentTeamId === 'object' ? coach.currentTeamId : null;
  const nationality = typeof coach.nationalityId === 'object' ? coach.nationalityId : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 bg-gray-800 p-6 rounded-lg border border-gray-700">
        <BackButton to="/coaches" label="Back" />
        <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center border-2 border-gray-600 text-3xl">
          👔
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{coach.name}</h1>
          <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
            <span>{nationality?.name ?? 'N/A'}</span>
            {team && (
              <>
                <span className="text-gray-600">•</span>
                <span className="text-green-400">{team.name}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Win Rate</p>
          <p className="text-2xl font-bold text-green-400">{coach.winRate ?? 0}%</p>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Matches</p>
          <p className="text-2xl font-bold text-white">{coach.totalMatches ?? 0}</p>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Wins</p>
          <p className="text-2xl font-bold text-green-400">{coach.wins ?? 0}</p>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Draws / Losses</p>
          <p className="text-2xl font-bold text-white">
            <span className="text-yellow-400">{coach.draws ?? 0}</span>
            <span className="text-gray-600 mx-1">/</span>
            <span className="text-red-400">{coach.losses ?? 0}</span>
          </p>
        </div>
      </div>

      {/* Matches History */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Matches History</h2>
        <Table
          headers={['Date', 'Time', 'Home', { label: 'Score', align: 'center' as const }, 'Away', 'Result']}
          isLoading={matchesLoading}
          isEmpty={!matchesLoading && (!matches || matches.length === 0)}
          emptyMessage="No matches found for this coach."
        >
          {matches?.map((match) => {
            const dateObj = new Date(match.date);
            const dateLabel = dateObj.toLocaleDateString('en-GB');
            const timeLabel = dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            const homeScore = match.score?.home ?? 0;
            const awayScore = match.score?.away ?? 0;

            const isHome = match.homeLineup?.managerId === coachId;
            const coachScore = isHome ? homeScore : awayScore;
            const opponentScore = isHome ? awayScore : homeScore;

            let result = '-';
            let resultClass = 'text-gray-400';

            if (match.status === 'completed') {
              if (coachScore > opponentScore) {
                result = 'W';
                resultClass = 'text-green-400 bg-green-500/20';
              } else if (coachScore === opponentScore) {
                result = 'D';
                resultClass = 'text-yellow-400 bg-yellow-500/20';
              } else {
                result = 'L';
                resultClass = 'text-red-400 bg-red-500/20';
              }
            }

            return (
              <tr key={match._id} className="hover:bg-gray-700/40 transition-colors">
                <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">{dateLabel}</td>
                <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">{timeLabel}</td>
                <td className="px-4 py-3 text-sm text-white font-medium">
                  {match.homeTeamId?.name ?? 'Unknown'}
                </td>
                <td className="px-4 py-3 text-sm text-white font-bold text-center whitespace-nowrap">
                  {match.score?.home ?? '-'} : {match.score?.away ?? '-'}
                </td>
                <td className="px-4 py-3 text-sm text-white font-medium">
                  {match.awayTeamId?.name ?? 'Unknown'}
                </td>
                <td className="px-4 py-3 text-sm whitespace-nowrap">
                  {match.status === 'completed' ? (
                    <span className={`inline-block px-3 py-1 rounded text-xs font-bold ${resultClass}`}>
                      {result}
                    </span>
                  ) : (
                    <span className="text-gray-500 text-xs">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      </div>
    </div>
  );
};

export default CoachDetailsPage;