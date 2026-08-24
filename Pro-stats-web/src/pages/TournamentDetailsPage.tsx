import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTournament } from '../hooks/api/useTournaments';
import { useSeasons, useSeason, useAddTeamToSeason, useRemoveTeamFromSeason } from '../hooks/api/useSeasons';
import { useTeams } from '../hooks/api/useTeams';
import AddSeasonModal from '../components/modals/AddSeasonModal';
import Table from '../components/ui/Table/Table';
import { EntitySelect, CreateButton, DeleteButton } from '../components/ui';
import type { Season } from '../types/season.types';
import type { Team } from '../types/team.types';

const TournamentDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedSeasonId, setSelectedSeasonId] = useState('');
  const [isSeasonModalOpen, setIsSeasonModalOpen] = useState(false);

  const { data: tournament, isLoading: tournamentLoading, error: tournamentError } = useTournament(id);
  const { data: seasons } = useSeasons(id);
  const { data: seasonDetail, isLoading: seasonDetailLoading } = useSeason(selectedSeasonId || undefined);
  const { data: allTeams } = useTeams();

  const addTeamMutation = useAddTeamToSeason();
  const removeTeamMutation = useRemoveTeamFromSeason();

  // STRICT: only teams from the selected season
  const enrolledTeams = seasonDetail?.teams ?? [];
  const enrolledTeamIds = new Set(enrolledTeams.map((t: Team) => t._id));
  const availableTeams = (allTeams ?? []).filter((t: Team) => !enrolledTeamIds.has(t._id));

  const handleSeasonChange = (seasonId: string) => {
    setSelectedSeasonId(seasonId);
  };

  const handleAddTeam = async (teamId: string) => {
    if (!selectedSeasonId || !teamId) return;
    await addTeamMutation.mutateAsync({ seasonId: selectedSeasonId, teamId });
  };

  const handleRemoveTeam = async (teamId: string) => {
    if (!selectedSeasonId) return;
    await removeTeamMutation.mutateAsync({ seasonId: selectedSeasonId, teamId });
  };

  if (tournamentLoading) {
    return <div className="text-center text-green-400 py-8">Loading tournament...</div>;
  }

  if (tournamentError || !tournament) {
    return (
      <div className="text-center text-red-500 py-8 bg-red-500/10 rounded-lg">
        Failed to load tournament details.
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-2">
        <button
          onClick={() => navigate('/tournaments')}
          className="text-gray-400 hover:text-white transition-colors"
        >
          ← Back to Tournaments
        </button>
      </div>

      <div className="border-b border-gray-700 pb-6">
        <h1 className="text-3xl font-bold text-white mb-2">{tournament.name}</h1>
        <div className="flex items-center gap-3">
          <span className="inline-block bg-gray-700 text-green-400 text-xs px-3 py-1 rounded-full uppercase tracking-wider">
            {tournament.type}
          </span>
          {typeof tournament.countryId === 'object' && tournament.countryId?.name && (
            <span className="text-gray-400 text-sm">🌍 {tournament.countryId.name}</span>
          )}
        </div>
      </div>

      {/* Seasons Section */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Seasons</h2>
          <CreateButton onClick={() => setIsSeasonModalOpen(true)} label="Create New Season" />
        </div>

        {(seasons ?? []).length === 0 ? (
          <p className="text-gray-500">No seasons created yet for this tournament.</p>
        ) : (
          <div className="space-y-6">
            {/* Season Selector */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Select Season</label>
              <select
                value={selectedSeasonId}
                onChange={(e) => handleSeasonChange(e.target.value)}
                className="w-full max-w-md bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
              >
                <option value="">-- Choose a season --</option>
                {(seasons ?? []).map((season: Season) => (
                  <option key={season._id} value={season._id}>
                    {season.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Team Manager — Table View */}
            {selectedSeasonId && seasonDetail && (
              <div className="border-t border-gray-700 pt-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Teams in {seasonDetail.label}
                </h3>

                {/* Add Team Control */}
                <div className="flex items-end gap-3 mb-6">
                  <div className="flex-1 max-w-md">
                    <EntitySelect<Team>
                      label="Assign Team to Season"
                      items={availableTeams}
                      value=""
                      onChange={handleAddTeam}
                      getLabel={(team: Team) => team.name}
                      placeholder="Search teams..."
                      strictMatch
                      required={false}
                    />
                  </div>
                </div>

                {/* Teams Table */}
                <Table
                  headers={['Team', 'Country', 'Type', '']}
                  isLoading={seasonDetailLoading}
                  isEmpty={!seasonDetailLoading && enrolledTeams.length === 0}
                  emptyMessage="No teams assigned to this season yet."
                >
                  {enrolledTeams.map((team: Team) => (
                    <tr
                      key={team._id}
                      onClick={() => navigate(`/clubs/${team._id}`)}
                      className="hover:bg-gray-700/40 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {team.logoUrl ? (
                            <img
                              src={team.logoUrl}
                              alt={team.name}
                              className="w-9 h-9 rounded-full object-contain bg-gray-700"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-gray-400 text-sm font-bold">
                              {team.shortName?.charAt(0) ?? team.name?.charAt(0) ?? '?'}
                            </div>
                          )}
                          <div>
                            <span className="text-white font-medium text-sm block">{team.name}</span>
                            <span className="text-gray-500 text-xs">{team.shortName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">
                        {typeof team.countryId === 'object' ? team.countryId?.name ?? '-' : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-blue-900/50 text-blue-400 px-2 py-1 rounded text-xs font-bold uppercase">
                          {team.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <DeleteButton
                          onClick={() => handleRemoveTeam(team._id)}
                          confirmMessage={`Remove ${team.name} from this season?`}
                        />
                      </td>
                    </tr>
                  ))}
                </Table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reuse existing AddSeasonModal */}
      {isSeasonModalOpen && id && (
        <AddSeasonModal
          isOpen={isSeasonModalOpen}
          onClose={() => setIsSeasonModalOpen(false)}
          competitionId={id}
          competitionName={tournament.name}
        />
      )}
    </div>
  );
};

export default TournamentDetailsPage;