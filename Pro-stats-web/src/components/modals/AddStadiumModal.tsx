import { useState } from 'react';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { CreateStadiumDTO } from '../../types/stadium.types';
import type { Country } from '../../hooks/api/useCountries';

interface AddStadiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStadium: (payload: CreateStadiumDTO) => Promise<void>;
  isSubmitting?: boolean;
}

const AddStadiumModal: React.FC<AddStadiumModalProps> = ({ isOpen, onClose, onAddStadium, isSubmitting }) => {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [countryId, setCountryId] = useState('');
  const [capacity, setCapacity] = useState('');

  const { data: countries } = useCountries();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddStadium({
      name,
      city,
      countryId,
      capacity: capacity ? Number(capacity) : undefined,
    });
    setName('');
    setCity('');
    setCountryId('');
    setCapacity('');
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
          Add New Stadium
        </h2>
        
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Name *</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Anfield"
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500" 
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">City</label>
            <input 
              type="text" 
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Liverpool"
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
              placeholder="e.g. 53394"
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500" 
            />
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Creating..." label="Create Stadium" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStadiumModal;