import { useNavigate } from 'react-router-dom';
import type { PopulatedMatch } from '../../types/match.types';
import { UpdateButton, DeleteButton } from '../ui';

interface MatchRowProps {
  match: PopulatedMatch;
  onEdit: (match: PopulatedMatch) => void;
  onDelete: (match: PopulatedMatch) => void;
  onManageSquad: (match: PopulatedMatch) => void;
}

  const MatchRow: React.FC<MatchRowProps> = ({ match, onEdit, onDelete, onManageSquad }) => {  const navigate = useNavigate();

  const dateObj = new Date(match.date);
  const dateLabel = dateObj.toLocaleDateString('en-GB');
  const timeLabel = dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <tr className="hover:bg-gray-700/40 transition-colors">
      <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">{dateLabel}</td>
      <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">{timeLabel}</td>
      <td className="px-4 py-3 text-sm text-white font-medium">{match.homeTeamId?.name ?? 'Unknown'}</td>
      <td className="px-4 py-3 text-sm text-white font-bold text-center whitespace-nowrap">
        {match.score?.home ?? '-'} : {match.score?.away ?? '-'}
      </td>
      <td className="px-4 py-3 text-sm text-white font-medium">{match.awayTeamId?.name ?? 'Unknown'}</td>
            <td className="px-4 py-3 text-sm whitespace-nowrap">
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/match/${match._id}`)}
            className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-600/50 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
          >
            View
          </button>
          <UpdateButton onClick={() => onEdit(match)} />
          <button
            onClick={() => onManageSquad(match)}
            className="bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 border border-purple-600/50 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
          >
            Squad
          </button>
          <DeleteButton
            onClick={() => onDelete(match)}
            confirmMessage="Are you sure you want to delete this match?"
          />
        </div>
      </td>
    </tr>
  );
};

export default MatchRow;