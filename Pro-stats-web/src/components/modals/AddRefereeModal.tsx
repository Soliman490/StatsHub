import { useState } from 'react';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { Country } from '../../hooks/api/useCountries';

interface AddRefereeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddReferee: (refereeData: any) => Promise<void>;
}

const AddRefereeModal: React.FC<AddRefereeModalProps> = ({ isOpen, onClose, onAddReferee }) => {
  const [name, setName] = useState('');
  const [nationalityId, setNationalityId] = useState('');

  const { data: countries } = useCountries();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert("Referee name is required!");
      return;
    }

    const payload = {
      name,
      nationalityId: nationalityId || undefined,
    };

    try {
      await onAddReferee(payload);
      setName('');
      setNationalityId('');
      onClose();
    } catch (error) {
      console.error("Failed to submit referee", error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
          Add New Referee
        </h2>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Name *</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Ahmed El-Ghandour"
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500" 
            />
          </div>

          <EntitySelect<Country>
            label="Nationality"
            items={countries ?? []}
            value={nationalityId}
            onChange={setNationalityId}
            getLabel={(country: Country) => country.name}
            placeholder="Search country..."
            strictMatch
          />

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" label="Create Referee" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRefereeModal;