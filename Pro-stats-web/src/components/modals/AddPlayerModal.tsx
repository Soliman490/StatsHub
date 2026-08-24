import { useState, useMemo } from 'react';
import { useTeams } from '../../hooks/api/useTeams';
import { useCountries } from '../../hooks/api/useCountries';
import type { CreatePlayerPayload } from '../../types/player.types';
import type { Team } from '../../types/team.types';
import type { Country } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';

interface AddPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (payload: CreatePlayerPayload) => void;
  isSubmitting?: boolean;
}

const AddPlayerModal: React.FC<AddPlayerModalProps> = ({ isOpen, onClose, onAdd, isSubmitting }) => {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('GK');
  const [teamId, setTeamId] = useState('');
  const [nationalTeamId, setNationalTeamId] = useState('');
  const [nationalityId, setNationalityId] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [height, setHeight] = useState('');
  const [preferredFoot, setPreferredFoot] = useState<'Left' | 'Right' | 'Both'>('Right');

  const { data: teams } = useTeams();
  const { data: countries } = useCountries();


  const clubTeams = useMemo(() => {
    if (!teams) return [];
    return teams.filter((t) => t.type !== 'national');
  }, [teams]);

  const nationalTeams = useMemo(() => {
    if (!teams) return [];
    return teams.filter((t) => t.type === 'national');
  }, [teams]);

  const positions = [
    { code: 'GK', label: 'GK - Goalkeeper' },
    { code: 'CB', label: 'CB - Center Back' },
    { code: 'RB', label: 'RB - Right Back' },
    { code: 'LB', label: 'LB - Left Back' },
    { code: 'CDM', label: 'CDM - Defensive Midfielder' },
    { code: 'CM', label: 'CM - Central Midfielder' },
    { code: 'CAM', label: 'CAM - Attacking Midfielder' },
    { code: 'RW', label: 'RW - Right Winger' },
    { code: 'LW', label: 'LW - Left Winger' },
    { code: 'CF', label: 'CF - Center Forward' },
    { code: 'ST', label: 'ST - Striker' }
  ];

  if (!isOpen) return null;

  const calculateAge = (dob: string) => {
    if (!dob) return '';
    const today = new Date();
    const birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const age = calculateAge(birthDate);

  const resetForm = () => {
    setName('');
    setPosition('GK');
    setTeamId('');
    setNationalTeamId('');
    setNationalityId('');
    setBirthDate('');
    setPreferredFoot('Right');
    setHeight('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nationalityId) {
      alert('Please select Nationality from the list!');
      return;
    }

    onAdd({
      name,
      birthDate,
      nationalityId,
      preferredFoot,
      primaryPosition: position,
      primaryTeamId: teamId || undefined,
      nationalTeamId: nationalTeamId || undefined,
      height: height ? Number(height) : undefined,
    });

    resetForm();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm overflow-y-auto py-10">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl my-auto">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">Add New Player</h2>
        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm text-gray-400 mb-1">Player Name</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bukayo Saka" className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500" />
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

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Date of Birth</label>
              <input type="date" required value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500" />
            </div>
            <div className="w-24">
              <label className="block text-sm text-gray-400 mb-1">Age</label>
              <input type="text" readOnly value={age} className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-gray-400 text-center cursor-not-allowed" placeholder="-" />
            </div>
          </div>

          <EntitySelect<Team>
            label="Current Club (optional)"
            items={clubTeams}
            value={teamId}
            onChange={setTeamId}
            getLabel={(team: Team) => team.name}
            placeholder="Search registered clubs..."
          />

          <EntitySelect<Team>
            label="National Team (optional)"
            items={nationalTeams}
            value={nationalTeamId}
            onChange={setNationalTeamId}
            getLabel={(team: Team) => team.name}
            placeholder="Search national teams..."
            required={false}
          />

          <div>
            <label className="block text-sm text-gray-400 mb-1">Position</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            >
              {positions.map(pos => (
                <option key={pos.code} value={pos.code}>{pos.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Preferred Foot</label>
            <select value={preferredFoot} onChange={(e) => setPreferredFoot(e.target.value as 'Left' | 'Right' | 'Both')} className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500">
              <option value="Right">Right</option>
              <option value="Left">Left</option>
              <option value="Both">Both</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Height (cm)</label>
            <input
              type="number"
              min="140"
              max="220"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="e.g. 180"
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            />
          </div>

                    <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Creating..." label="Create Player" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPlayerModal;