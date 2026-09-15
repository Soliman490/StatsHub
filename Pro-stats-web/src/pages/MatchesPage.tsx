import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMatches, useCreateMatch, useUpdateMatch, useDeleteMatch } from '../hooks/api/useMatches';
import EditMatchModal from '../components/modals/EditMatchModal';
import MatchFilters from '../components/matches/MatchFilters';
import MatchesTable from '../components/matches/MatchesTable';
import AddMatchModal from '../components/modals/AddMatchModal';
import type { CreateMatchDTO, PopulatedMatch } from '../types/match.types';
import SquadBuilderModal from '../components/modals/SquadBuilderModal';
import { CreateButton } from '../components/ui';

const MatchesPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [editingMatch, setEditingMatch] = useState<PopulatedMatch | null>(null);
  const { mutateAsync: updateMatch } = useUpdateMatch();
  const { mutateAsync: deleteMatch } = useDeleteMatch();
  const [squadMatch, setSquadMatch] = useState<PopulatedMatch | null>(null);

  const competitionId = searchParams.get('competitionId') ?? '';
  const seasonId = searchParams.get('seasonId') ?? '';
  const matchday = searchParams.get('matchday') ?? '';

  const { data: matches, isLoading, error } = useMatches(
    competitionId || undefined,
    seasonId || undefined,
    matchday || undefined
  );
  
  const { mutateAsync: createMatch } = useCreateMatch();

  const handleCompetitionChange = (newCompetitionId: string) => {
    const next = new URLSearchParams(searchParams);
    if (newCompetitionId) {
      next.set('competitionId', newCompetitionId);
    } else {
      next.delete('competitionId');
    }
    next.delete('seasonId');
    next.delete('matchday');
    setSearchParams(next);
  };

  const handleSeasonChange = (newSeasonId: string) => {
    const next = new URLSearchParams(searchParams);
    if (newSeasonId) {
      next.set('seasonId', newSeasonId);
    } else {
      next.delete('seasonId');
    }
    next.delete('matchday');
    setSearchParams(next);
  };

  const handleMatchdayChange = (newMatchday: string) => {
    const next = new URLSearchParams(searchParams);
    if (newMatchday) {
      next.set('matchday', newMatchday);
    } else {
      next.delete('matchday');
    }
    setSearchParams(next);
  };

  const handleAddMatch = async (matchData: CreateMatchDTO) => {
    await createMatch(matchData);
  };

  const handleEdit = (match: PopulatedMatch) => {
    setEditingMatch(match);
  };

  const handleUpdateMatch = async (id: string, data: Record<string, any>) => {
    await updateMatch({ id, data });
  };

  const handleManageSquad = (match: PopulatedMatch) => {
    setSquadMatch(match);
  };

    const handleDelete = async (match: PopulatedMatch) => {
    await deleteMatch(match._id);
  };

  const hasFilters = !!competitionId && !!seasonId;

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Matches Center</h1>
          <p className="text-gray-400">Manage all tournament fixtures and results</p>
        </div>
        <CreateButton onClick={() => setIsAddModalOpen(true)} label="Add New Match" />
      </div>

      <MatchFilters
        competitionId={competitionId}
        seasonId={seasonId}
        matchday={matchday}
        onCompetitionChange={handleCompetitionChange}
        onSeasonChange={handleSeasonChange}
        onMatchdayChange={handleMatchdayChange}
      />

      {error && (
        <div className="text-center text-red-500 py-8 bg-red-500/10 rounded-lg mb-6">
          Failed to load matches.
        </div>
      )}

      {!hasFilters ? (
        <div className="text-center text-gray-500 py-16 bg-gray-800/50 rounded-lg border border-gray-700">
          Select a Tournament and Season above to view matches.
        </div>
      ) : (
        <MatchesTable
          matches={matches ?? []}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onManageSquad={handleManageSquad}
        />
      )}

      <AddMatchModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddMatch={handleAddMatch}
      />

      <EditMatchModal
        isOpen={!!editingMatch}
        onClose={() => setEditingMatch(null)}
        match={editingMatch}
        onUpdateMatch={handleUpdateMatch}
      />

      <SquadBuilderModal
        isOpen={!!squadMatch}
        onClose={() => setSquadMatch(null)}
        match={squadMatch}
      />
    </div>
  );
};

export default MatchesPage;