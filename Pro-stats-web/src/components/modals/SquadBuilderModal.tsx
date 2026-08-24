import { useState, useEffect } from 'react';
import { useMatchSquads, useSaveMatchSquads } from '../../hooks/api/useMatchSquads';
import SquadTeamPanel from '../matches/SquadTeamPanel';
import type { PopulatedMatch } from '../../types/match.types';
import type { SquadSelectionMap } from '../../types/matchsquad.types';

// في أعلى ملف SquadBuilderModal.tsx بعد الـ imports
export function getId(value: string | { _id: string } | undefined | null): string | undefined {
  if (!value) return undefined;
  return typeof value === 'string' ? value : value._id;
}

// ... بقية الكود

interface SquadBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: PopulatedMatch | null;
}

const emptySelection = (defaultPosition = ''): SquadSelectionMap[string] => ({
  selected: false,
  isStarting: false,
  shirtNumber: '',
  position: defaultPosition,
});

const SquadBuilderModal: React.FC<SquadBuilderModalProps> = ({ isOpen, onClose, match }) => {
  const [homeSelections, setHomeSelections] = useState<SquadSelectionMap>({});
  const [awaySelections, setAwaySelections] = useState<SquadSelectionMap>({});

  const { data: existingSquads } = useMatchSquads(match?._id);
  const { mutateAsync: saveSquads, isPending } = useSaveMatchSquads();

  // Prefill from already-saved squad entries whenever the modal opens for a given match
  useEffect(() => {
  if (isOpen && existingSquads && match) {
    const home: SquadSelectionMap = {};
    const away: SquadSelectionMap = {};

    const homeTeamId = getId(match.homeTeamId);
    const awayTeamId = getId(match.awayTeamId);

    existingSquads.forEach((entry) => {
      const entryTeamId = getId(entry.teamId);
      const entryPlayerId = getId(entry.playerId);
      if (!entryPlayerId || !entryTeamId) return;

      const selectionEntry: SquadSelectionMap[string] = {
        selected: true,
        isStarting: entry.isStarting,
        shirtNumber: entry.shirtNumber?.toString() ?? '',
        position: entry.position ?? '',
      };

      if (entryTeamId === homeTeamId) {
        home[entryPlayerId] = selectionEntry;
      } else if (entryTeamId === awayTeamId) {
        away[entryPlayerId] = selectionEntry;
      }
      // else: entry belongs to neither team on this match — discarded intentionally
    });

    setHomeSelections(home);
    setAwaySelections(away);
  }
}, [isOpen, existingSquads, match]);

  if (!isOpen || !match) return null;

  const createHandlers = (setFn: React.Dispatch<React.SetStateAction<SquadSelectionMap>>) => ({
    onToggleSelected: (playerId: string, defaultPosition: string) => {
      setFn((prev) => {
        const current = prev[playerId] ?? emptySelection(defaultPosition);
        return { ...prev, [playerId]: { ...current, selected: !current.selected } };
      });
    },
    onToggleStarting: (playerId: string) => {
      setFn((prev) => {
        const current = prev[playerId];
        if (!current) return prev;
        return { ...prev, [playerId]: { ...current, isStarting: !current.isStarting } };
      });
    },
    onShirtNumberChange: (playerId: string, value: string) => {
      setFn((prev) => {
        const current = prev[playerId] ?? emptySelection();
        return { ...prev, [playerId]: { ...current, shirtNumber: value } };
      });
    },
    onPositionChange: (playerId: string, value: string) => {
      setFn((prev) => {
        const current = prev[playerId] ?? emptySelection();
        return { ...prev, [playerId]: { ...current, position: value } };
      });
    },
  });

  const homeHandlers = createHandlers(setHomeSelections);
  const awayHandlers = createHandlers(setAwaySelections);

  const buildEntries = (selections: SquadSelectionMap, teamId: string) =>
    Object.entries(selections)
      .filter(([, sel]) => sel.selected)
      .map(([playerId, sel]) => ({
        teamId,
        playerId,
        shirtNumber: Number(sel.shirtNumber) || 0,
        position: sel.position || 'N/A',
        isStarting: sel.isStarting,
      }));

  const handleSave = async () => {
    const entries = [
      ...buildEntries(homeSelections, match.homeTeamId._id),
      ...buildEntries(awaySelections, match.awayTeamId._id),
    ];

    try {
      await saveSquads({
        matchId: match._id,
        teamIds: [match.homeTeamId._id, match.awayTeamId._id],
        entries,
      });
      onClose();
    } catch (error) {
      console.error('Failed to save squads', error);
      alert('Failed to save squads. Please check console for details.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-white mb-1 border-b border-gray-700 pb-2">
          Manage Squad
        </h2>
        <p className="text-gray-400 text-sm mb-4">
          {match.homeTeamId?.name ?? 'Home'} vs {match.awayTeamId?.name ?? 'Away'}
        </p>

        <div className="flex gap-4">
          <SquadTeamPanel
            teamId={match.homeTeamId._id}
            teamName={match.homeTeamId?.name ?? 'Home Team'}
            teamType={match.homeTeamId.type}   // ← new

            selections={homeSelections}
            {...homeHandlers}
          />
          <SquadTeamPanel
            teamId={match.awayTeamId._id}
            teamName={match.awayTeamId?.name ?? 'Away Team'}
            teamType={match.awayTeamId.type}   // ← new
            selections={awaySelections}
            {...awayHandlers}
          />
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-700">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded text-gray-300 hover:bg-gray-700 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="px-4 py-2 rounded bg-green-600 hover:bg-green-500 text-white font-medium transition-colors disabled:opacity-50"
          >
            {isPending ? 'Saving...' : 'Save Squad'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SquadBuilderModal;