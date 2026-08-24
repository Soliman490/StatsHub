import { useState, useMemo } from 'react';
import { usePlayers, useCreatePlayer, useDeletePlayer, useUpdatePlayer } from '../hooks/api/usePlayers';
import { useTeams } from '../hooks/api/useTeams';
import AddPlayerModal from '../components/modals/AddPlayerModal';
import EditPlayerModal from '../components/modals/EditPlayerModal';
import PlayersTable from '../components/players/PlayersTable';
import { EntitySelect, CreateButton } from '../components/ui';
import type { CreatePlayerPayload, Player } from '../types/player.types';
import type { Team } from '../types/team.types';

const PlayersPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teamId, setTeamId] = useState('');
  const [position, setPosition] = useState('');
  const [nameQuery, setNameQuery] = useState('');

  const { data: players, isLoading, isError } = usePlayers();
  const { data: teams } = useTeams();
  const createPlayer = useCreatePlayer();
  const deletePlayer = useDeletePlayer();
  const updatePlayer = useUpdatePlayer();
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  const positionOptions = useMemo(() => {
    if (!players) return [];
    const unique = new Set(players.map((p) => p.primaryPosition).filter(Boolean));
    return Array.from(unique).sort();
  }, [players]);

  const filteredPlayers = useMemo(() => {
    if (!players) return [];
    return players.filter((player) => {
      const team = typeof player.primaryTeamId === 'object' ? player.primaryTeamId : null;

      const matchesTeam = !teamId || team?._id === teamId;
      const matchesPosition = !position || player.primaryPosition === position;
      const matchesName = !nameQuery || player.name.toLowerCase().includes(nameQuery.toLowerCase());

      return matchesTeam && matchesPosition && matchesName;
    });
  }, [players, teamId, position, nameQuery]);

  const handleAddPlayer = (payload: CreatePlayerPayload) => {
    createPlayer.mutate(payload, {
      onSuccess: () => setIsModalOpen(false),
    });
  };

  const handleEditPlayer = (player: Player) => {
    setEditingPlayer(player);
  };

  const handleUpdatePlayer = (id: string, data: Partial<CreatePlayerPayload>) => {
    updatePlayer.mutate(
      { id, data },
      { onSuccess: () => setEditingPlayer(null) }
    );
  };

  const handleDeletePlayer = (player: Player) => {
    deletePlayer.mutate(player._id);
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-sm">
        <h1 className="text-xl font-bold text-white">Players Database</h1>
        <CreateButton onClick={() => setIsModalOpen(true)} label="Add New Player" />
      </header>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-wrap gap-4">
        <div className="w-64">
          <EntitySelect<Team>
            label="Club"
            items={teams ?? []}
            value={teamId}
            onChange={setTeamId}
            getLabel={(team: Team) => team.name}
            placeholder="Search club..."
          />
        </div>

        <div className="w-48">
          <label className="block text-sm text-gray-400 mb-1">Position</label>
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
          >
            <option value="">All Positions</option>
            {positionOptions.map((pos) => (
              <option key={pos} value={pos}>{pos}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm text-gray-400 mb-1">Player Name</label>
          <input
            type="text"
            value={nameQuery}
            onChange={(e) => setNameQuery(e.target.value)}
            placeholder="Search by name..."
            className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
          />
        </div>
      </div>

      {isError ? (
        <div className="text-red-400 text-center py-10">
          Failed to load players. Is the API server running?
        </div>
      ) : (
        <PlayersTable
          players={filteredPlayers}
          isLoading={isLoading}
          onEdit={handleEditPlayer}
          onDelete={handleDeletePlayer}
        />
      )}

      <AddPlayerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddPlayer}
        isSubmitting={createPlayer.isPending}
      />

      <EditPlayerModal
        isOpen={!!editingPlayer}
        onClose={() => setEditingPlayer(null)}
        player={editingPlayer}
        onUpdate={handleUpdatePlayer}
        isSubmitting={updatePlayer.isPending}
      />
    </div>
  );
};

export default PlayersPage;