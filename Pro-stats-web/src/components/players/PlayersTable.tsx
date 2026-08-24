import Table from '../ui/Table/Table';
import PlayerRow from './PlayerRow';
import type { Player } from '../../types/player.types';


interface PlayersTableProps {
  players: Player[];
  isLoading: boolean;
  onEdit: (player: Player) => void;
  onDelete: (player: Player) => void;
}

const HEADERS = ['Player', 'Position', 'Nationality', 'Height', 'Date of Birth', { label: 'Age', align: 'center' as const }, 'Actions'];

const PlayersTable: React.FC<PlayersTableProps> = ({ players, isLoading, onEdit, onDelete }) => {
  return (
    <Table
      headers={HEADERS}
      isLoading={isLoading}
      isEmpty={!isLoading && players.length === 0}
      emptyMessage="No players found."
    >
      {players.map((player) => (
        <PlayerRow key={player._id} player={player} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </Table>
  );
};

export default PlayersTable;