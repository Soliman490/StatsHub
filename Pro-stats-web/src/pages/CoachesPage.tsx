import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useManagers, useCreateManager, useUpdateManager, useDeleteManager } from '../hooks/api/useManagers';
import AddCoachModal from '../components/modals/AddCoachModal';
import EditManagerModal from '../components/modals/EditManagerModal';
import { CreateButton, UpdateButton, DeleteButton } from '../components/ui';
import type { Manager, CreateManagerPayload } from '../types/manager.types';

const calculateAge = (birthDate?: string): number | null => {
  if (!birthDate) return null;
  const today = new Date();
  const dob = new Date(birthDate);
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};

export default function CoachesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingManager, setEditingManager] = useState<Manager | null>(null);
  const [nameQuery, setNameQuery] = useState('');

  const { data: managers, isLoading, isError } = useManagers();
  const createManager = useCreateManager();
  const updateManager = useUpdateManager();
  const deleteManager = useDeleteManager();

  const filteredManagers = useMemo(() => {
    if (!managers) return [];
    if (!nameQuery) return managers;
    return managers.filter((m) => m.name.toLowerCase().includes(nameQuery.toLowerCase()));
  }, [managers, nameQuery]);

  const handleAddManager = (payload: CreateManagerPayload) => {
    createManager.mutate(payload, {
      onSuccess: () => setIsModalOpen(false),
    });
  };

  const handleUpdateManager = (id: string, data: Partial<CreateManagerPayload>) => {
    updateManager.mutate({ id, data }, {
      onSuccess: () => setEditingManager(null),
    });
  };

  const handleDeleteManager = (manager: Manager) => {
    deleteManager.mutate(manager._id);
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center bg-gray-800 p-4 rounded-lg border border-gray-700">
        <h1 className="text-xl font-bold text-white">Managers & Coaches</h1>
        <CreateButton onClick={() => setIsModalOpen(true)} label="Add New Manager" />
      </header>

      <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 max-w-xs">
        <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Search by Name</label>
        <input
          type="text"
          value={nameQuery}
          onChange={(e) => setNameQuery(e.target.value)}
          placeholder="Search managers..."
          className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
        />
      </div>

      {isLoading && <div className="text-center text-green-400 py-8">Loading managers...</div>}
      {isError && <div className="text-center text-red-400 py-8">Failed to load managers.</div>}

      {!isLoading && !isError && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredManagers.map((manager) => {
            const team = typeof manager.currentTeamId === 'object' ? manager.currentTeamId : null;
            const age = calculateAge(manager.birthDate);

            return (
              <Link
                key={manager._id}
                to={`/coaches/${manager._id}`}
                className="bg-gray-800 rounded-lg border border-gray-700 p-6 text-center relative hover:border-green-500 hover:shadow-green-900/20 transition-all cursor-pointer group"
              >
                <span className="absolute top-4 right-4 text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">{age ?? '-'} yrs</span>
                <div className="w-16 h-16 bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center border-2 border-gray-600 text-2xl group-hover:border-green-500 transition-colors">👔</div>
                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-green-400 transition-colors">{manager.name}</h3>
                <p className="text-gray-400 text-sm mb-1">{team?.name ?? 'Free Agent'}</p>
                <p className="text-gray-500 text-xs mb-4">
                  {typeof manager.nationalityId === 'object' ? manager.nationalityId?.name ?? '-' : '-'}
                </p>
                <div className="bg-gray-700/50 rounded p-3 mb-4 text-sm">
                  <span className="block text-gray-400 text-xs">Win Rate</span>
                  <span className="font-semibold text-green-400">{manager.winRate ?? 0}%</span>
                </div>
                <div className="flex justify-center gap-2" onClick={(e) => e.preventDefault()}>
                  <UpdateButton onClick={() => setEditingManager(manager)} />
                  <DeleteButton
                    onClick={() => handleDeleteManager(manager)}
                    confirmMessage={`Delete ${manager.name}? This cannot be undone.`}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <AddCoachModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAdd={handleAddManager} isSubmitting={createManager.isPending} />
      <EditManagerModal
        isOpen={!!editingManager}
        onClose={() => setEditingManager(null)}
        manager={editingManager}
        onUpdate={handleUpdateManager}
        isSubmitting={updateManager.isPending}
      />
    </div>
  );
}