import Table from '../ui/Table/Table';
import MatchRow from './MatchRow';
import type { PopulatedMatch } from '../../types/match.types';

interface MatchesTableProps {
  matches: PopulatedMatch[];
  isLoading: boolean;
  onEdit: (match: PopulatedMatch) => void;
  onDelete: (match: PopulatedMatch) => void;
  onManageSquad: (match: PopulatedMatch) => void;
}

const HEADERS = ['Date', 'Time', 'Home', { label: 'Score', align: 'center' as const }, 'Away', 'Status', 'Actions'];

const MatchesTable: React.FC<MatchesTableProps> = ({ 
  matches, 
  isLoading, 
  onEdit, 
  onDelete, 
  onManageSquad // 1. استلمناها هنا
}) => {
  return (
    <Table
      headers={HEADERS}
      isLoading={isLoading}
      isEmpty={!isLoading && matches.length === 0}
      emptyMessage="No matches found for this tournament and season."
    >
      {matches.map((match) => (
        <MatchRow 
          key={match._id} 
          match={match} 
          onEdit={onEdit} 
          onDelete={onDelete} 
          onManageSquad={onManageSquad} // 2. مررناها للـ MatchRow
        />
      ))}
    </Table>
  );
};

export default MatchesTable;