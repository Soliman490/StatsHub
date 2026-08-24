import { useState } from 'react';
import { useReferees, useCreateReferee, useUpdateReferee, useDeleteReferee } from '../hooks/api/useReferees';
import type { Referee, CreateRefereeDTO } from '../types/referee.types';
import AddRefereeModal from '../components/modals/AddRefereeModal';
import EditRefereeModal from '../components/modals/EditRefereeModal';
import { CreateButton, UpdateButton, DeleteButton } from '../components/ui';

const RefereesPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingReferee, setEditingReferee] = useState<Referee | null>(null);
  const { data: referees, isLoading, error } = useReferees();
  const createRefereeMutation = useCreateReferee();
  const updateRefereeMutation = useUpdateReferee();
  const deleteRefereeMutation = useDeleteReferee();

  const handleAddReferee = async (refereeData: CreateRefereeDTO) => {
    try {
      await createRefereeMutation.mutateAsync(refereeData);
      setIsAddModalOpen(false);
    } catch (err) {
      alert("Failed to add referee. Please check console for details.");
    }
  };

  const handleUpdateReferee = async (id: string, data: Partial<CreateRefereeDTO>) => {
    try {
      await updateRefereeMutation.mutateAsync({ id, data });
      setEditingReferee(null);
    } catch (err) {
      alert("Failed to update referee. Please check console for details.");
    }
  };

  const handleDeleteReferee = (referee: Referee) => {
    deleteRefereeMutation.mutate(referee._id);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Referees</h1>
          <p className="text-gray-400">Manage match officials</p>
        </div>
        <CreateButton onClick={() => setIsAddModalOpen(true)} label="Add New Referee" />
      </div>

      {isLoading && <div className="text-center text-green-400 py-8">Loading referees...</div>}
      {error && <div className="text-center text-red-500 py-8 bg-red-500/10 rounded-lg">{error.message}</div>}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(referees ?? []).length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-12 bg-gray-800/50 rounded-lg border border-gray-700">
              No referees found. Click "Add New Referee" to create one.
            </div>
          ) : (
            (referees ?? []).map((referee: Referee) => (
              <div key={referee._id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-gray-600 transition-colors shadow-lg flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-700 rounded-full mb-4 flex items-center justify-center text-3xl">
                  ⏱️
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{referee.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{referee.nationalityId?.code || 'N/A'}</p>
                <span className={`text-xs px-3 py-1 rounded-full uppercase tracking-wider mb-4 ${referee.isActive ? 'bg-green-400/10 text-green-400' : 'bg-red-400/10 text-red-400'}`}>
                  {referee.isActive ? 'Active' : 'Inactive'}
                </span>
                <div className="flex justify-center gap-2">
                  <UpdateButton onClick={() => setEditingReferee(referee)} />
                  <DeleteButton
                    onClick={() => handleDeleteReferee(referee)}
                    confirmMessage={`Delete ${referee.name}? This cannot be undone.`}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <AddRefereeModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAddReferee={handleAddReferee} 
      />

      <EditRefereeModal
        isOpen={!!editingReferee}
        onClose={() => setEditingReferee(null)}
        referee={editingReferee}
        onUpdate={handleUpdateReferee}
        isSubmitting={updateRefereeMutation.isPending}
      />
    </div>
  );
};

export default RefereesPage;