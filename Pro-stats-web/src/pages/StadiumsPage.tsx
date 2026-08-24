import { useState } from 'react';
import { useStadiums, useCreateStadium, useUpdateStadium, useDeleteStadium } from '../hooks/api/useStadiums';
import type { Stadium, CreateStadiumDTO } from '../types/stadium.types';
import AddStadiumModal from '../components/modals/AddStadiumModal';
import EditStadiumModal from '../components/modals/EditStadiumModal';
import { CreateButton, UpdateButton, DeleteButton } from '../components/ui';

const StadiumsPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStadium, setEditingStadium] = useState<Stadium | null>(null);
  const { data: stadiums, isLoading, error } = useStadiums();
  const createStadiumMutation = useCreateStadium();
  const updateStadiumMutation = useUpdateStadium();
  const deleteStadiumMutation = useDeleteStadium();

  const handleAddStadium = async (stadiumData: CreateStadiumDTO) => {
    try {
      await createStadiumMutation.mutateAsync(stadiumData);
      setIsAddModalOpen(false);
    } catch (err) {
      alert("Failed to add stadium. Please check console for details.");
    }
  };

  const handleUpdateStadium = async (id: string, data: Partial<CreateStadiumDTO>) => {
    try {
      await updateStadiumMutation.mutateAsync({ id, data });
      setEditingStadium(null);
    } catch (err) {
      alert("Failed to update stadium. Please check console for details.");
    }
  };

  const handleDeleteStadium = (stadium: Stadium) => {
    deleteStadiumMutation.mutate(stadium._id);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Stadiums</h1>
          <p className="text-gray-400">Manage tournament venues and locations</p>
        </div>
        <CreateButton onClick={() => setIsAddModalOpen(true)} label="Add New Stadium" />
      </div>

      {isLoading && <div className="text-center text-green-400 py-8">Loading stadiums...</div>}
      {error && <div className="text-center text-red-500 py-8 bg-red-500/10 rounded-lg">{error.message}</div>}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(stadiums ?? []).length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-12 bg-gray-800/50 rounded-lg border border-gray-700">
              No stadiums found. Click "Add New Stadium" to create one.
            </div>
          ) : (
            (stadiums ?? []).map((stadium: Stadium) => (
              <div key={stadium._id} className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-gray-600 transition-colors shadow-lg flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-700 rounded-full mb-4 flex items-center justify-center text-3xl">
                  🏟️
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{stadium.name}</h3>
                {stadium.city && (
                  <p className="text-gray-400 text-sm mb-1">📍 {stadium.city}</p>
                )}
                {stadium.countryId && (
                  <p className="text-gray-400 text-sm mb-1">🌍 {stadium.countryId.name} ({stadium.countryId.code})</p>
                )}
                {stadium.capacity && (
                  <p className="text-gray-400 text-sm mb-4">👥 Capacity: {stadium.capacity.toLocaleString()}</p>
                )}
                <div className="flex justify-center gap-2">
                  <UpdateButton onClick={() => setEditingStadium(stadium)} />
                  <DeleteButton
                    onClick={() => handleDeleteStadium(stadium)}
                    confirmMessage={`Delete ${stadium.name}? This cannot be undone.`}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <AddStadiumModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAddStadium={handleAddStadium}
        isSubmitting={createStadiumMutation.isPending}
      />

      <EditStadiumModal
        isOpen={!!editingStadium}
        onClose={() => setEditingStadium(null)}
        stadium={editingStadium}
        onUpdate={handleUpdateStadium}
        isSubmitting={updateStadiumMutation.isPending}
      />
    </div>
  );
};

export default StadiumsPage;