import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTeam } from '../hooks/api/useTeams';
import { useMatchesByTeam } from '../hooks/api/useMatches';
import { usePlayers } from '../hooks/api/usePlayers';
import { useManagerByTeam } from '../hooks/api/useManagers';
import { BackButton } from '../components/ui';
import Table from '../components/ui/Table/Table';

type Tab = 'matches' | 'players';

const ClubDetailsPage = () => {
  const { clubId } = useParams<{ clubId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('matches');

  const { data: club, isLoading: clubLoading } = useTeam(clubId);
  const { data: matches, isLoading: matchesLoading } = useMatchesByTeam(clubId);
  const { data: players, isLoading: playersLoading } = usePlayers(clubId);
  const { data: coach } = useManagerByTeam(clubId);

  if (clubLoading) {
    return <div className="text-gray-400 text-center py-10">Loading club...</div>;
  }

  if (!club) {
    return (
      <div className="text-center py-10 space-y-4">
        <p className="text-red-400">Club not found.</p>
        <BackButton to="/clubs" label="Back to Clubs" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 bg-gray-800 p-6 rounded-lg border border-gray-700">
        <BackButton to="/clubs" label="Back" />
        <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center border-2 border-gray-600">
          <span className="text-xl font-bold text-gray-300">{club.shortName}</span>
        </div>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">{club.name}</h1>
            {coach && (
              <Link
                to={`/coaches/${coach._id}`}
                className="text-sm text-gray-400 bg-gray-700/60 px-3 py-1 rounded-full border border-gray-600 hover:border-green-500 hover:text-green-400 transition-colors"
              >
                👔 {coach.name}
              </Link>
            )}
          </div>
          <p className="text-gray-400 text-sm">{club.countryId?.name || 'N/A'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('matches')}
          className={`px-6 py-3 text-sm font-semibold uppercase tracking-wider transition-colors relative ${
            activeTab === 'matches'
              ? 'text-green-400'
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          Matches
          {activeTab === 'matches' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-500" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('players')}
          className={`px-6 py-3 text-sm font-semibold uppercase tracking-wider transition-colors relative ${
            activeTab === 'players'
              ? 'text-green-400'
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          Players
          {activeTab === 'players' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-500" />
          )}
        </button>
      </div>

      {/* Matches Table */}
      {activeTab === 'matches' && (
        <Table
          headers={['Date', 'Time', 'Home', { label: 'Score', align: 'center' as const }, 'Away', 'Status', '']}
          isLoading={matchesLoading}
          isEmpty={!matchesLoading && (!matches || matches.length === 0)}
          emptyMessage="No matches found for this club."
        >
          {matches?.map((match) => {
            const dateObj = new Date(match.date);
            const dateLabel = dateObj.toLocaleDateString('en-GB');
            const timeLabel = dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            const isHome = match.homeTeamId?._id === clubId;
            const isAway = match.awayTeamId?._id === clubId;

            return (
              <tr
                key={match._id}
                onClick={() => navigate(`/match/${match._id}`)}
                className="hover:bg-gray-700/40 transition-colors cursor-pointer"
              >
                <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">{dateLabel}</td>
                <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">{timeLabel}</td>
                <td className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${isHome ? 'text-green-400' : 'text-white'}`}>
                  {match.homeTeamId?.name ?? 'Unknown'}
                </td>
                <td className="px-4 py-3 text-sm text-white font-bold text-center whitespace-nowrap">
                  {match.score?.home ?? '-'} : {match.score?.away ?? '-'}
                </td>
                <td className={`px-4 py-3 text-sm font-medium whitespace-nowrap ${isAway ? 'text-green-400' : 'text-white'}`}>
                  {match.awayTeamId?.name ?? 'Unknown'}
                </td>
                <td className="px-4 py-3 text-sm whitespace-nowrap">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    match.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                    match.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-gray-700 text-gray-400'
                  }`}>
                    {match.status === 'in_progress' ? 'Live' : match.status}
                  </span>
                </td>
                {/* Action column — stopPropagation prevents navigation */}
                <td className="px-4 py-3 text-sm whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                  {/* Placeholder for future action buttons (Edit, Delete, etc.) */}
                  {/* Example: <EditButton onClick={() => handleEditMatch(match)} /> */}
                </td>
              </tr>
            );
          })}
        </Table>
      )}

      {/* Players Table */}
      {activeTab === 'players' && (
        <Table
          headers={['Player', 'Position', 'Nationality', 'Height', 'Age']}
          isLoading={playersLoading}
          isEmpty={!playersLoading && (!players || players.length === 0)}
          emptyMessage="No players found for this club."
        >
          {players?.map((player) => {
            const age = player.birthDate
              ? Math.floor((Date.now() - new Date(player.birthDate).getTime()) / 31557600000)
              : '-';

            return (
              <tr key={player._id} className="hover:bg-gray-700/40 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {player.imageUrl ? (
                      <img src={player.imageUrl} alt={player.name} className="w-9 h-9 rounded-full object-cover bg-gray-700" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-gray-400 text-sm">
                        {player.name?.charAt(0) ?? '?'}
                      </div>
                    )}
                    <span className="text-white font-medium text-sm">{player.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="bg-blue-900/50 text-blue-400 px-2 py-1 rounded text-xs font-bold">
                    {player.primaryPosition}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-300">
                  {typeof player.nationalityId === 'object' ? player.nationalityId?.name ?? '-' : '-'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">
                  {player.height ? `${player.height} cm` : '-'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-300">{age}</td>
              </tr>
            );
          })}
        </Table>
      )}
    </div>
  );
};

export default ClubDetailsPage;