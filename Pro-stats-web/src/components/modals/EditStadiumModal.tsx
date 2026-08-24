import { useState, useEffect } from 'react';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { Stadium, CreateStadiumDTO } from '../../types/stadium.types';
import type { Country } from '../../hooks/api/useCountries';

interface EditStadiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  stadium: Stadium | null;
  onUpdate: (id: string, data: Partial<CreateStadiumDTO>) => void;
  isSubmitting?: boolean;
}

const EditStadiumModal: React.FC<EditStadiumModalProps> = ({ isOpen, onClose, stadium, onUpdate, isSubmitting }) => {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [countryId, setCountryId] = useState('');
  const [capacity, setCapacity] = useState('');

  const { data: countries } = useCountries();

  useEffect(() => {
    if (isOpen && stadium) {
      setName(stadium.name);
      setCity(stadium.city ?? '');
      const nat = typeof stadium.countryId === 'object' ? stadium.countryId : null;
      setCountryId(nat?._id ?? '');
      setCapacity(stadium.capacity?.toString() ?? '');
    }
  }, [isOpen, stadium]);

  if (!isOpen || !stadium) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(stadium._id, {
      name,
      city,
      countryId,
      capacity: capacity ? Number(capacity) : undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
          Edit Stadium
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

          <div>
            <label className="block text-sm text-gray-400 mb-1">City</label>
            <input 
              type="text" 
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500" 
            />
          </div>

          <EntitySelect<Country>
            label="Country"
            items={countries ?? []}
            value={countryId}
            onChange={setCountryId}
            getLabel={(country: Country) => country.name}
            placeholder="Search country..."
            strictMatch
          />

          <div>
            <label className="block text-sm text-gray-400 mb-1">Capacity</label>
            <input 
              type="number" 
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500" 
            />
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Saving..." label="Save Changes" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditStadiumModal;