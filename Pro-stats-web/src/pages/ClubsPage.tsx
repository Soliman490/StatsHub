import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTeams, useCreateTeam, useUpdateTeam, useDeleteTeam } from '../hooks/api/useTeams';
import AddClubModal from '../components/modals/AddClubModal';
import EditClubModal from '../components/modals/EditClubModal';
import { CreateButton, UpdateButton, DeleteButton } from '../components/ui';
import type { CreateTeamPayload, Team } from '../types/team.types';

const ClubsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const { data: teams, isLoading, isError } = useTeams();
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();

  const handleAddClub = (payload: CreateTeamPayload) => {
    createTeam.mutate(payload, {
      onSuccess: () => setIsModalOpen(false),
    });
  };

  const handleUpdateClub = (id: string, data: Partial<CreateTeamPayload>) => {
    updateTeam.mutate({ id, data }, {
      onSuccess: () => setEditingTeam(null),
    });
  };

  const handleDeleteClub = (team: Team) => {
    deleteTeam.mutate(team._id);
  };

  if (isLoading) {
    return <div className="text-gray-400 text-center py-10">Loading clubs...</div>;
  }

  if (isError) {
    return (
      <div className="text-red-400 text-center py-10">
        Failed to load clubs. Is the API server running?
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-sm">
        <h1 className="text-xl font-bold text-white">Clubs Database</h1>
        <CreateButton onClick={() => setIsModalOpen(true)} label="Add New Club" />
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {teams?.map((team) => (
          <Link
            key={team._id}
            to={`/clubs/${team._id}`}
            className="bg-gray-800 rounded-lg border border-gray-700 p-6 shadow-sm flex flex-col items-center text-center hover:border-green-500 hover:shadow-green-900/20 transition-all cursor-pointer group"
          >
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mb-4 border-2 border-gray-600 group-hover:border-green-500 transition-colors">
              <span className="text-xl font-bold text-gray-300 group-hover:text-white transition-colors">{team.shortName}</span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{team.name}</h3>
            <p className="text-gray-400 text-sm mb-4">{team.countryId?.code || 'N/A'}</p>
            <div className="flex justify-center gap-2" onClick={(e) => e.preventDefault()}>
              <UpdateButton onClick={() => setEditingTeam(team)} />
              <DeleteButton
                onClick={() => handleDeleteClub(team)}
                confirmMessage={`Delete ${team.name}? This cannot be undone.`}
              />
            </div>
          </Link>
        ))}
      </div>

      <AddClubModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddClub}
        isSubmitting={createTeam.isPending}
      />

      <EditClubModal
        isOpen={!!editingTeam}
        onClose={() => setEditingTeam(null)}
        team={editingTeam}
        onUpdate={handleUpdateClub}
        isSubmitting={updateTeam.isPending}
      />
    </div>
  );
};

export default ClubsPage;