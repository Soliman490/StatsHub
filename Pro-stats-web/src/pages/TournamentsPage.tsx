import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTournaments, useCreateTournament, useUpdateTournament, useDeleteTournament } from '../hooks/api/useTournaments';
import type { Tournament, CreateTournamentDTO } from '../types/tournament.types';
import AddTournamentModal from '../components/modals/AddTournamentModal';
import EditTournamentModal from '../components/modals/EditTournamentModal';
import AddSeasonModal from '../components/modals/AddSeasonModal';
import { CreateButton, UpdateButton, DeleteButton } from '../components/ui';

const TournamentsPage = () => {
  const navigate = useNavigate();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [seasonModalTournament, setSeasonModalTournament] = useState<{ _id: string; name: string } | null>(null);
  const { data: tournaments, isLoading, error } = useTournaments();
  const createTournamentMutation = useCreateTournament();
  const updateTournamentMutation = useUpdateTournament();
  const deleteTournamentMutation = useDeleteTournament();

  const handleAddTournament = async (tournamentData: CreateTournamentDTO) => {
    try {
      await createTournamentMutation.mutateAsync(tournamentData);
      setIsAddModalOpen(false);
    } catch (err) {
      alert("Failed to add tournament. Please check console for details.");
    }
  };

  const handleUpdateTournament = async (id: string, data: Partial<CreateTournamentDTO>) => {
    try {
      await updateTournamentMutation.mutateAsync({ id, data });
      setEditingTournament(null);
    } catch (err) {
      alert("Failed to update tournament. Please check console for details.");
    }
  };

  const handleDeleteTournament = (tournament: Tournament) => {
    deleteTournamentMutation.mutate(tournament._id);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Tournaments</h1>
          <p className="text-gray-400">Manage leagues, cups, and friendly competitions</p>
        </div>
        <CreateButton onClick={() => setIsAddModalOpen(true)} label="Add New Tournament" />
      </div>

      {isLoading && <div className="text-center text-green-400 py-8">Loading tournaments...</div>}
      {error && <div className="text-center text-red-500 py-8 bg-red-500/10 rounded-lg">{error.message}</div>}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(tournaments ?? []).length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-12 bg-gray-800/50 rounded-lg border border-gray-700">
              No tournaments found. Click "Add New Tournament" to create one.
            </div>
          ) : (
            (tournaments ?? []).map((tournament: Tournament) => (
              <div
                key={tournament._id}
                onClick={() => navigate(`/tournaments/${tournament._id}`)}
                className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-green-500 hover:bg-gray-750 transition-all cursor-pointer shadow-lg flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 bg-gray-700 rounded-full mb-4 flex items-center justify-center text-3xl">
                  {tournament.type === 'League' ? '🏆' : tournament.type === 'Cup' ? '🏅' : '🤝'}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{tournament.name}</h3>
                <span className="inline-block bg-gray-700 text-green-400 text-xs px-3 py-1 rounded-full mb-2 uppercase tracking-wider">
                  {tournament.type}
                </span>
                {typeof tournament.countryId === 'object' && tournament.countryId?.name && (
                  <p className="text-gray-400 text-sm mb-4">🌍 Country: {tournament.countryId.name}</p>
                )}
                <div className="flex justify-center gap-2 mb-4" onClick={(e) => e.stopPropagation()}>
                  <UpdateButton onClick={() => setEditingTournament(tournament)} />
                  <DeleteButton
                    onClick={() => handleDeleteTournament(tournament)}
                    confirmMessage={`Delete ${tournament.name}? This cannot be undone.`}
                  />
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSeasonModalTournament({ _id: tournament._id, name: tournament.name });
                  }}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-green-400 rounded transition-colors text-sm font-medium border border-gray-600"
                >
                  + Add Season
                </button>
              </div>
            ))
          )}
        </div>
      )}

      <AddTournamentModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAddTournament={handleAddTournament}
        isSubmitting={createTournamentMutation.isPending}
      />

      <EditTournamentModal
        isOpen={!!editingTournament}
        onClose={() => setEditingTournament(null)}
        tournament={editingTournament}
        onUpdate={handleUpdateTournament}
        isSubmitting={updateTournamentMutation.isPending}
      />

      {seasonModalTournament && (
        <AddSeasonModal
          isOpen={!!seasonModalTournament}
          onClose={() => setSeasonModalTournament(null)}
          competitionId={seasonModalTournament._id}
          competitionName={seasonModalTournament.name}
        />
      )}
    </div>
  );
};

export default TournamentsPage;