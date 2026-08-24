import { useState } from 'react';
import { useTeams } from '../../hooks/api/useTeams';
import { useCountries } from '../../hooks/api/useCountries';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { CreateManagerPayload } from '../../types/manager.types';
import type { Team } from '../../types/team.types';
import type { Country } from '../../hooks/api/useCountries';

interface AddCoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (payload: CreateManagerPayload) => void;
  isSubmitting?: boolean;
}

export default function AddCoachModal({ isOpen, onClose, onAdd, isSubmitting }: AddCoachModalProps) {
  const [name, setName] = useState('');
  const [teamId, setTeamId] = useState('');
  const [nationalityId, setNationalityId] = useState('');
  const [birthDate, setBirthDate] = useState('');

  const { data: teams } = useTeams();
  const { data: countries } = useCountries();

  const calculateAge = (dob: string) => {
    if (!dob) return '';
    const today = new Date();
    const dobDate = new Date(dob);
    let age = today.getFullYear() - dobDate.getFullYear();
    const m = today.getMonth() - dobDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) age--;
    return age;
  };

  const age = calculateAge(birthDate);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nationalityId) {
      alert('Please select Nationality from the list!');
      return;
    }

    onAdd({
      name,
      nationalityId,
      birthDate,
      currentTeamId: teamId || undefined,
    });

    setName('');
    setTeamId('');
    setNationalityId('');
    setBirthDate('');
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6">Add Manager</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter coach name..."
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

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Date of Birth</label>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white"
              />
            </div>
            <div className="w-24">
              <label className="block text-sm text-gray-400 mb-1">Age</label>
              <input type="text" readOnly value={age} className="w-full bg-gray-800 border border-gray-600 rounded p-2.5 text-gray-400 text-center cursor-not-allowed" placeholder="-" />
            </div>
          </div>

          <EntitySelect<Team>
            label="Current Club (optional)"
            items={teams ?? []}
            value={teamId}
            onChange={setTeamId}
            getLabel={(team: Team) => team.name}
            placeholder="Search registered clubs..."
          />

                    <div className="flex justify-end gap-3 mt-6">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" isLoading={isSubmitting} loadingLabel="Creating..." label="Create Manager" />
          </div>
        </form>
      </div>
    </div>
  );
}