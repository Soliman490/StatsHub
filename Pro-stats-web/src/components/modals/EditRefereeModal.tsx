import { useState, useEffect } from 'react';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { Referee, CreateRefereeDTO } from '../../types/referee.types';
import type { Country } from '../../hooks/api/useCountries';

interface EditRefereeModalProps {
  isOpen: boolean;
  onClose: () => void;
  referee: Referee | null;
  onUpdate: (id: string, data: Partial<CreateRefereeDTO>) => void;
  isSubmitting?: boolean;
}

const EditRefereeModal: React.FC<EditRefereeModalProps> = ({ isOpen, onClose, referee, onUpdate, isSubmitting }) => {
  const [name, setName] = useState('');
  const [nationalityId, setNationalityId] = useState('');

  const { data: countries } = useCountries();

  useEffect(() => {
    if (isOpen && referee) {
      setName(referee.name);
      const nat = typeof referee.nationalityId === 'object' ? referee.nationalityId : null;
      setNationalityId(nat?._id ?? '');
    }
  }, [isOpen, referee]);

  if (!isOpen || !referee) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Referee name is required!");
      return;
    }
    onUpdate(referee._id, { name, nationalityId: nationalityId || undefined });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
          Edit Referee
        </h2>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Name *</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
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
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Saving..." label="Save Changes" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditRefereeModal;