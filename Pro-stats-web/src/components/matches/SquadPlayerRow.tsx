interface SquadPlayerRowProps {
  playerName: string;
  selected: boolean;
  isStarting: boolean;
  shirtNumber: string;
  position: string;
  onToggleSelected: () => void;
  onToggleStarting: () => void;
  onShirtNumberChange: (value: string) => void;
  onPositionChange: (value: string) => void;
}

const SquadPlayerRow: React.FC<SquadPlayerRowProps> = ({
  playerName,
  selected,
  isStarting,
  shirtNumber,
  position,
  onToggleSelected,
  onToggleStarting,
  onShirtNumberChange,
  onPositionChange,
}) => {
  return (
    <div className="flex items-center gap-3 py-2 px-3 rounded hover:bg-gray-700/40 transition-colors">
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggleSelected}
        className="w-4 h-4 accent-green-500"
      />
      <span className={`flex-1 text-sm ${selected ? 'text-white' : 'text-gray-500'}`}>{playerName}</span>

      <input
        type="number"
        min="1"
        max="99"
        value={shirtNumber}
        disabled={!selected}
        onChange={(e) => onShirtNumberChange(e.target.value)}
        placeholder="#"
        className="w-14 bg-gray-700 border border-gray-600 rounded p-1.5 text-white text-sm text-center disabled:opacity-40"
      />

      <input
        type="text"
        value={position}
        disabled={!selected}
        onChange={(e) => onPositionChange(e.target.value)}
        placeholder="Pos"
        className="w-16 bg-gray-700 border border-gray-600 rounded p-1.5 text-white text-sm text-center disabled:opacity-40"
      />

      <label className="flex items-center gap-1.5 text-xs text-gray-400 w-20">
        <input
          type="checkbox"
          checked={isStarting}
          disabled={!selected}
          onChange={onToggleStarting}
          className="w-3.5 h-3.5 accent-blue-500 disabled:opacity-40"
        />
        Starting
      </label>
    </div>
  );
};

export default SquadPlayerRow;