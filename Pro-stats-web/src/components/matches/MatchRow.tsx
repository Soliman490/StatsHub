import { useNavigate } from 'react-router-dom';
import type { PopulatedMatch } from '../../types/match.types';
import { UpdateButton, DeleteButton } from '../ui';

interface MatchRowProps {
  match: PopulatedMatch;
  onEdit: (match: PopulatedMatch) => void;
  onDelete: (match: PopulatedMatch) => void;
  onManageSquad: (match: PopulatedMatch) => void;
}

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

// Displays the existing match.status enum values as-is (title-cased) — no remapping, no new status system.
const STATUS_DISPLAY: Record<string, { label: string; className: string }> = {
  scheduled: { label: 'Scheduled', className: 'bg-gray-600/20 text-gray-400 border-gray-600/50' },
  in_progress: { label: 'In Progress', className: 'bg-blue-600/20 text-blue-400 border-blue-600/50' },
  completed: { label: 'Completed', className: 'bg-green-600/20 text-green-400 border-green-600/50' },
};

const MatchRow: React.FC<MatchRowProps> = ({ match, onEdit, onDelete, onManageSquad }) => {
  const navigate = useNavigate();

  const dateObj = new Date(match.date);
  const dateLabel = dateObj.toLocaleDateString('en-GB');
  const timeLabel = dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <tr
      onClick={() => navigate(`/match/${match._id}`)}
      className="hover:bg-gray-700/40 transition-colors cursor-pointer"
    >
      <td className="px-4 py-3 text-sm text-gray-300 whitespace-nowrap">{dateLabel}</td>
      <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">{timeLabel}</td>
      <td className="px-4 py-3 text-sm text-white font-medium">{match.homeTeamId?.name ?? 'Unknown'}</td>
      <td className="px-4 py-3 text-sm text-white font-bold text-center whitespace-nowrap">
        {match.score?.home ?? '-'} : {match.score?.away ?? '-'}
      </td>
      <td className="px-4 py-3 text-sm text-white font-medium">{match.awayTeamId?.name ?? 'Unknown'}</td>
      <td className="px-4 py-3 text-sm whitespace-nowrap">
        {(() => {
          const status = STATUS_DISPLAY[match.status] ?? { label: match.status, className: 'bg-gray-600/20 text-gray-400 border-gray-600/50' };
          return (
            <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium border ${status.className}`}>
              {status.label}
            </span>
          );
        })()}
      </td>
      <td className="px-4 py-3 text-sm whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-2">
          <UpdateButton onClick={() => onEdit(match)} />
          <button
            onClick={() => onManageSquad(match)}
            className="bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 border border-purple-600/50 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
          >
            <UsersIcon />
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