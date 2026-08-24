import { usePlayersByTeam } from '../../hooks/api/usePlayers';
import SquadPlayerRow from './SquadPlayerRow';
import type { SquadSelectionMap } from '../../types/matchsquad.types';

interface SquadTeamPanelProps {
  teamId: string;
  teamName: string;
  teamType: 'club' | 'national';   // ← new
  selections: SquadSelectionMap;
  onToggleSelected: (playerId: string, defaultPosition: string) => void;
  onToggleStarting: (playerId: string) => void;
  onShirtNumberChange: (playerId: string, value: string) => void;
  onPositionChange: (playerId: string, value: string) => void;
}

const SquadTeamPanel: React.FC<SquadTeamPanelProps> = ({
  teamId,
  teamName,
  teamType,   // ← new
  selections,
  onToggleSelected,
  onToggleStarting,
  onShirtNumberChange,
  onPositionChange,
}) => {
  const { data: players, isLoading } = usePlayersByTeam(teamId, teamType);

  return (
    <div className="flex-1 bg-gray-900/40 border border-gray-700 rounded-lg p-3">
      <h3 className="text-white font-bold mb-2 pb-2 border-b border-gray-700">{teamName}</h3>

      {isLoading && <p className="text-gray-500 text-sm">Loading roster...</p>}
      {!isLoading && players?.length === 0 && (
        <p className="text-gray-500 text-sm">No players found for this team.</p>
      )}

      <div className="max-h-80 overflow-y-auto space-y-1">
        {players?.map((player) => {
          const sel = selections[player._id] ?? {
            selected: false,
            isStarting: false,
            shirtNumber: '',
            position: player.primaryPosition ?? '',
          };
          return (
            <SquadPlayerRow
              key={player._id}
              playerName={player.name}
              selected={sel.selected}
              isStarting={sel.isStarting}
              shirtNumber={sel.shirtNumber}
              position={sel.position}
              onToggleSelected={() => onToggleSelected(player._id, player.primaryPosition ?? '')}
              onToggleStarting={() => onToggleStarting(player._id)}
              onShirtNumberChange={(value) => onShirtNumberChange(player._id, value)}
              onPositionChange={(value) => onPositionChange(player._id, value)}
            />
          );
        })}
      </div>
    </div>
  );
};

export default SquadTeamPanel;