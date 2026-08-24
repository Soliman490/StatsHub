import { useTournaments } from '../../hooks/api/useTournaments';
import { useSeasons } from '../../hooks/api/useSeasons';
import type { Tournament } from '../../types/tournament.types';
import type { Season } from '../../types/season.types';

interface MatchFiltersProps {
  competitionId: string;
  seasonId: string;
  matchday: string;
  onCompetitionChange: (competitionId: string) => void;
  onSeasonChange: (seasonId: string) => void;
  onMatchdayChange: (matchday: string) => void;
}

const MatchFilters: React.FC<MatchFiltersProps> = ({
  competitionId,
  seasonId,
  matchday,
  onCompetitionChange,
  onSeasonChange,
  onMatchdayChange,
}) => {
  const { data: tournaments } = useTournaments();
  const { data: seasons } = useSeasons(competitionId || undefined);

  return (
    <div className="flex gap-4 mb-6 bg-gray-800 border border-gray-700 rounded-xl p-4">
      <div className="flex-1 max-w-xs">
        <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Tournament</label>
        <select
          value={competitionId}
          onChange={(e) => onCompetitionChange(e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
        >
          <option value="">Select a tournament...</option>
          {(tournaments ?? []).map((tournament: Tournament) => (
            <option key={tournament._id} value={tournament._id}>{tournament.name}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 max-w-xs">
        <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Season</label>
        <select
          value={seasonId}
          disabled={!competitionId}
          onChange={(e) => onSeasonChange(e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <option value="">
            {competitionId ? 'Select a season...' : 'Select tournament first'}
          </option>
          {(seasons ?? []).map((season: Season) => (
            <option key={season._id} value={season._id}>{season.label}</option>
          ))}
        </select>
      </div>
      
      <div className="w-32">
        <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Matchday</label>
        <input
          type="number"
          min="1"
          value={matchday}
          disabled={!seasonId}
          onChange={(e) => onMatchdayChange(e.target.value)}
          placeholder="All"
          className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
};

export default MatchFilters;