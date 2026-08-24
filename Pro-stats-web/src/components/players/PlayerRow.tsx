import React from 'react';
import { useNavigate } from 'react-router-dom'; // ← NEW
import type { Player } from '../../types/player.types';
import { UpdateButton, DeleteButton } from '../ui';

interface PlayerRowProps {
  player: Player;
  onEdit: (player: Player) => void;
  onDelete: (player: Player) => void;
}

const calculateAge = (birthDate: string): number | null => {
  if (!birthDate) return null;
  const today = new Date();
  const dob = new Date(birthDate);
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

const PlayerRow: React.FC<PlayerRowProps> = ({ player, onEdit, onDelete }) => {
  const navigate = useNavigate(); // ← NEW
  const team = typeof player.primaryTeamId === 'object' ? player.primaryTeamId : null;
  const nationalTeam = typeof player.nationalTeamId === 'object' ? player.nationalTeamId : null;
  const age = calculateAge(player.birthDate);
  const dobLabel = player.birthDate ? new Date(player.birthDate).toLocaleDateString('en-GB') : '-';

  return (
    <tr className="hover:bg-gray-700/40 transition-colors">
      {/* ← Player cell is now clickable */}
      <td 
        className="px-4 py-3 cursor-pointer"
        onClick={() => navigate(`/players/${player._id}`)}
      >
        <div className="flex items-center gap-3">
          {player.imageUrl ? (
            <img
              src={player.imageUrl}
              alt={player.name}
              className="w-9 h-9 rounded-full object-cover bg-gray-700"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-gray-400 text-sm">
              {player.name?.charAt(0) ?? '?'}
            </div>
          )}
          <div>
            <p className="text-white font-medium text-sm hover:text-green-400 transition-colors">
              {player.name}
            </p>
            <p className="text-gray-500 text-xs">{team?.name ?? 'Free Agent'}</p>
            <p className="text-gray-500 text-xs">{nationalTeam?.name ?? 'No National Team'}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className="bg-blue-900/50 text-blue-400 px-2 py-1 rounded text-xs font-bold">
          {player.primaryPosition}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-gray-300">{player.nationalityId?.name || '-'}</td>
      <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">
        {player.height ? `${player.height} cm` : '-'}
      </td>
      <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">{dobLabel}</td>
      <td className="px-4 py-3 text-sm text-gray-300 text-center">{age ?? '-'}</td>
      <td className="px-4 py-3 text-sm whitespace-nowrap">
        <div className="flex gap-2">
          <UpdateButton onClick={() => onEdit(player)} />
          <DeleteButton
            onClick={() => onDelete(player)}
            confirmMessage={`Delete ${player.name}? This cannot be undone.`}
          />
        </div>
      </td>
    </tr>
  );
};

export default PlayerRow;