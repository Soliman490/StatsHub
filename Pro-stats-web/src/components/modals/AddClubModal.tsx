import { useState } from 'react';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { CreateTeamPayload } from '../../types/team.types';
import type { Country } from '../../hooks/api/useCountries';

interface AddClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (payload: CreateTeamPayload) => void;
  isSubmitting?: boolean;
}

const AddClubModal: React.FC<AddClubModalProps> = ({ isOpen, onClose, onAdd, isSubmitting }) => {
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [countryId, setCountryId] = useState('');
  const [type, setType] = useState<'club' | 'national'>('club');

  const { data: countries } = useCountries();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ name, shortName, countryId, type });
    setName('');
    setShortName('');
    setCountryId('');
    setType('club');
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
          Add New Club
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Club Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Liverpool FC"
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Short Name</label>
            <input
              type="text"
              required
              maxLength={5}
              value={shortName}
              onChange={(e) => setShortName(e.target.value.toUpperCase())}
              placeholder="e.g. LIV"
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
            <label className="block text-sm text-gray-400 mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'club' | 'national')}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            >
              <option value="club">Club</option>
              <option value="national">National Team</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Creating..." label="Create Club" disabled={!countryId} />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClubModal;