import { useState, useEffect } from 'react';
import { useTeams } from '../../hooks/api/useTeams';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { Manager, CreateManagerPayload } from '../../types/manager.types';
import type { Team } from '../../types/team.types';
import type { Country } from '../../hooks/api/useCountries';

interface EditManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  manager: Manager | null;
  onUpdate: (id: string, data: Partial<CreateManagerPayload>) => void;
  isSubmitting?: boolean;
}

const EditManagerModal: React.FC<EditManagerModalProps> = ({ isOpen, onClose, manager, onUpdate, isSubmitting }) => {
  const [name, setName] = useState('');
  const [teamId, setTeamId] = useState('');
  const [nationalityId, setNationalityId] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [winRate, setWinRate] = useState('');

  const { data: teams } = useTeams();
  const { data: countries } = useCountries();

  useEffect(() => {
    if (isOpen && manager) {
      setName(manager.name);
      const nat = typeof manager.nationalityId === 'object' ? manager.nationalityId : null;
      setNationalityId(nat?._id ?? '');
      setBirthDate(manager.birthDate ? manager.birthDate.split('T')[0] : '');
      setWinRate(manager.winRate?.toString() ?? '');
      const club = typeof manager.currentTeamId === 'object' ? manager.currentTeamId : null;
      setTeamId(club?._id ?? '');
    }
  }, [isOpen, manager]);

  if (!isOpen || !manager) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nationalityId) {
      alert('Please select Nationality from the list!');
      return;
    }
    

    onUpdate(manager._id, {
      name,
      nationalityId,
      birthDate,
      currentTeamId: teamId || undefined,
      winRate: winRate ? Number(winRate) : undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6">Edit Manager</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white"
            />
          </div>

          <EntitySelect<Country>
            label="Nationality"
            items={countries ?? []}
            value={nationalityId}
            onChange={setNationalityId}
            getLabel={(country: Country) => country.name}
            placeholder="Search Country..."
            strictMatch
          />

          <div>
            <label className="block text-sm text-gray-400 mb-1">Date of Birth</label>
            <input
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white"
            />
          </div>

          <EntitySelect<Team>
            label="Current Club (optional)"
            items={teams ?? []}
            value={teamId}
            onChange={setTeamId}
            getLabel={(team: Team) => team.name}
            placeholder="Search registered clubs..."
          />

          <div>
            <label className="block text-sm text-gray-400 mb-1">Win Rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={winRate}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '' || (Number(val) >= 0 && Number(val) <= 100)) {
                  setWinRate(val);
                }
              }}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Saving..." />
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditManagerModal;