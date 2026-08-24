import { useState, useEffect, useMemo } from 'react';
import { useTeams } from '../../hooks/api/useTeams';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { Player, CreatePlayerPayload } from '../../types/player.types';
import type { Team } from '../../types/team.types';
import type { Country } from '../../hooks/api/useCountries';

interface EditPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  player: Player | null;
  onUpdate: (id: string, data: Partial<CreatePlayerPayload>) => void;
  isSubmitting?: boolean;
}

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
  { code: 'ST', label: 'ST - Striker' },
];

  const EditPlayerModal: React.FC<EditPlayerModalProps> = ({ isOpen, onClose, player, onUpdate, isSubmitting }) => {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('GK');
  const [teamId, setTeamId] = useState('');
  const [nationalTeamId, setNationalTeamId] = useState('');
  const [nationalityId, setNationalityId] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [preferredFoot, setPreferredFoot] = useState<'Left' | 'Right' | 'Both'>('Right');
  const [height, setHeight] = useState('');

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

  useEffect(() => {
    if (isOpen && player) {
      setName(player.name);
      setPosition(player.primaryPosition);
      const currentNationalityId = typeof player.nationalityId === 'object' ? (player.nationalityId as Record<string, string>)._id : player.nationalityId;
      setNationalityId(currentNationalityId || '');
      setBirthDate(player.birthDate ? player.birthDate.split('T')[0] : '');
      setPreferredFoot(player.preferredFoot);
      setHeight(player.height?.toString() ?? '');

      const club = typeof player.primaryTeamId === 'object' ? player.primaryTeamId : null;
      setTeamId(club?._id ?? '');

      const currentNationalTeamId = typeof player.nationalTeamId === 'object'
        ? (player.nationalTeamId as { _id: string })._id
        : player.nationalTeamId;
      setNationalTeamId(currentNationalTeamId || '');
    }
  }, [isOpen, player]);

  if (!isOpen || !player) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nationalityId) {
      alert('Please select Nationality from the list!');
      return;
    }

    onUpdate(player._id, {
      name,
      birthDate,
      nationalityId,
      preferredFoot,
      primaryPosition: position,
      primaryTeamId: teamId || undefined,
      nationalTeamId: nationalTeamId || undefined,
      height: height ? Number(height) : undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm overflow-y-auto py-10">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl my-auto">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">Edit Player</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Player Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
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
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            />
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
              {positions.map((pos) => (
                <option key={pos.code} value={pos.code}>{pos.label}</option>
              ))}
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
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Preferred Foot</label>
            <select
              value={preferredFoot}
              onChange={(e) => setPreferredFoot(e.target.value as 'Left' | 'Right' | 'Both')}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            >
              <option value="Right">Right</option>
              <option value="Left">Left</option>
              <option value="Both">Both</option>
            </select>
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

export default EditPlayerModal;