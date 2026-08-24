import { useState, useEffect } from 'react';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { Tournament, CreateTournamentDTO } from '../../types/tournament.types';
import type { Country } from '../../hooks/api/useCountries';

interface EditTournamentModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournament: Tournament | null;
  onUpdate: (id: string, data: Partial<CreateTournamentDTO>) => void;
  isSubmitting?: boolean;
}

const EditTournamentModal: React.FC<EditTournamentModalProps> = ({ isOpen, onClose, tournament, onUpdate, isSubmitting }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'League' | 'Cup' | 'Friendly'>('League');
  const [countryId, setCountryId] = useState('');

  const { data: countries } = useCountries();

  useEffect(() => {
    if (isOpen && tournament) {
      setName(tournament.name);
      setType(tournament.type);
      const nat = typeof tournament.countryId === 'object' ? tournament.countryId : null;
      setCountryId(nat?._id ?? '');
    }
  }, [isOpen, tournament]);

  if (!isOpen || !tournament) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(tournament._id, { name, type, countryId });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
          Edit Tournament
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
            <label className="block text-sm text-gray-400 mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'League' | 'Cup' | 'Friendly')}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            >
              <option value="League">League</option>
              <option value="Cup">Cup</option>
              <option value="Friendly">Friendly</option>
            </select>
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

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Saving..." label="Save Changes" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTournamentModal;