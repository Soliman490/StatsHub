import React, { useState, useEffect } from 'react';
import { useSeasons } from '../../hooks/api/useSeasons';
import { useSeason } from '../../hooks/api/useSeasons';
import { useStadiums } from '../../hooks/api/useStadiums';
import { useTournaments } from '../../hooks/api/useTournaments';
import { useReferees } from '../../hooks/api/useReferees';
import { useManagers } from '../../hooks/api/useManagers';
import type { Manager } from '../../types/manager.types';
import { EntitySelect, SaveButton, CancelButton } from '../ui';
import type { PopulatedMatch } from '../../types/match.types';
import type { Tournament } from '../../types/tournament.types';
import type { Team } from '../../types/team.types';
import type { Stadium } from '../../types/stadium.types';
import type { Referee } from '../../types/referee.types';
import type { Season } from '../../types/season.types';

interface EditMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: PopulatedMatch | null;
  onUpdateMatch: (id: string, data: Record<string, unknown>) => Promise<void>;
}

const EditMatchModal: React.FC<EditMatchModalProps> = ({ isOpen, onClose, match, onUpdateMatch }) => {
  const [tournamentId, setTournamentId] = useState('');
  const [seasonId, setSeasonId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [matchday, setMatchday] = useState('');
  const [homeTeamId, setHomeTeamId] = useState('');
  const [awayTeamId, setAwayTeamId] = useState('');
  const [stadiumId, setStadiumId] = useState('');
  const [refereeId, setRefereeId] = useState('');
  const [homeManagerId, setHomeManagerId] = useState('');
  const [awayManagerId, setAwayManagerId] = useState('');
  const [homeScore, setHomeScore] = useState('0');
  const [awayScore, setAwayScore] = useState('0');
  const [status, setStatus] = useState<'scheduled' | 'in_progress' | 'completed'>('scheduled');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: tournaments } = useTournaments();
  const { data: stadiums } = useStadiums();
  const { data: referees } = useReferees();
  const { data: managers } = useManagers();
  const { data: seasonsForTournament } = useSeasons(tournamentId || undefined);

  // STRICT: Only fetch teams from the selected season
  const { data: seasonDetail } = useSeason(seasonId || undefined);
  const seasonTeams = seasonDetail?.teams ?? [];

  // Prefill form when match changes
  useEffect(() => {
    if (isOpen && match) {
      setSubmitError(null);
      const dateObj = new Date(match.date);
      setDate(dateObj.toISOString().split('T')[0]);
      setTime(dateObj.toTimeString().slice(0, 5));

      setTournamentId(match.competitionId ?? '');
      setSeasonId(match.seasonId?._id ?? '');
      setMatchday(match.matchday?.toString() ?? '');
      setHomeTeamId(match.homeTeamId?._id ?? '');
      setAwayTeamId(match.awayTeamId?._id ?? '');
      setStadiumId(match.stadiumId?._id ?? '');
      setRefereeId(match.refereeId?._id ?? '');
      setHomeManagerId(match.homeLineup?.managerId ?? '');
      setAwayManagerId(match.awayLineup?.managerId ?? '');
      setHomeScore(match.score?.home?.toString() ?? '0');
      setAwayScore(match.score?.away?.toString() ?? '0');
      setStatus(match.status);
    }
  }, [isOpen, match]);

  if (!isOpen || !match) return null;

  const handleTournamentChange = (id: string) => {
    setTournamentId(id);
    setSeasonId('');
    setHomeTeamId('');
    setAwayTeamId('');
  };

  const handleSeasonChange = (id: string) => {
    setSeasonId(id);
    setHomeTeamId('');
    setAwayTeamId('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!tournamentId || !seasonId || !homeTeamId || !awayTeamId || !stadiumId || !date || !time) {
      setSubmitError('Please fill all required fields!');
      return;
    }
    if (homeTeamId === awayTeamId) {
      setSubmitError('Home team and Away team cannot be the same!');
      return;
    }

    if (homeManagerId && awayManagerId && homeManagerId === awayManagerId) {
      setSubmitError('The same manager cannot be selected for both Home and Away teams!');
      return;
    }

    try {
      await onUpdateMatch(match._id, {
        competitionId: tournamentId,
        seasonId,
        stadiumId,
        homeTeamId,
        awayTeamId,
        date: new Date(`${date}T${time}`).toISOString(),
        matchday: matchday ? Number(matchday) : undefined,
        refereeId: refereeId || undefined,
        status,
        score: { home: Number(homeScore), away: Number(awayScore) },
        homeLineup: { managerId: homeManagerId || null },
        awayLineup: { managerId: awayManagerId || null },
      });
      onClose();
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Failed to update match. Please try again.';
      setSubmitError(message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-700 pb-2">
          Edit Match
        </h2>

        {submitError && (
          <div className="bg-red-500/20 border border-red-500 text-red-400 p-3 rounded mb-4 text-sm">
            {submitError}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <EntitySelect<Tournament>
            label="Tournament"
            items={tournaments ?? []}
            value={tournamentId}
            onChange={handleTournamentChange}
            getLabel={(tournament: Tournament) => tournament.name}
            placeholder="Search tournaments..."
            strictMatch
          />

          <div>
            <label className="block text-sm text-gray-400 mb-1">Season</label>
            <select
              value={seasonId}
              required
              disabled={!tournamentId}
              onChange={(e) => handleSeasonChange(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500 disabled:opacity-50"
            >
              <option value="">Select a season...</option>
              {(seasonsForTournament ?? []).map((season: Season) => (
                <option key={season._id} value={season._id}>{season.label}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Time</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Matchday</label>
            <input
              type="number"
              min="1"
              value={matchday}
              onChange={(e) => setMatchday(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            />
          </div>

          <EntitySelect<Referee>
            label="Referee"
            items={referees ?? []}
            value={refereeId}
            onChange={setRefereeId}
            getLabel={(referee: Referee) => referee.name}
            placeholder="Search referees..."
            strictMatch
          />

          <div className="flex gap-4">
            <div className="flex-1">
              <EntitySelect<Team>
                label="Home Team"
                items={seasonTeams} // ← STRICT: only season teams
                value={homeTeamId}
                onChange={setHomeTeamId}
                getLabel={(team: Team) => team.name}
                placeholder={seasonId ? 'Search team...' : 'Select season first'}
                strictMatch
                disabled={!seasonId}
              />
            </div>
            <div className="flex-1">
              <EntitySelect<Team>
                label="Away Team"
                items={seasonTeams} // ← STRICT: only season teams
                value={awayTeamId}
                onChange={setAwayTeamId}
                getLabel={(team: Team) => team.name}
                placeholder={seasonId ? 'Search team...' : 'Select season first'}
                strictMatch
                disabled={!seasonId}
              />
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <EntitySelect<Manager>
                label="Home Manager"
                items={managers ?? []}
                value={homeManagerId}
                onChange={setHomeManagerId}
                getLabel={(manager: Manager) => manager.name}
                placeholder="Select manager..."
                strictMatch
                required={false}
              />
            </div>
            <div className="flex-1">
              <EntitySelect<Manager>
                label="Away Manager"
                items={managers ?? []}
                value={awayManagerId}
                onChange={setAwayManagerId}
                getLabel={(manager: Manager) => manager.name}
                placeholder="Select manager..."
                strictMatch
                required={false}
              />
            </div>
          </div>

          <EntitySelect<Stadium>
            label="Stadium"
            items={stadiums ?? []}
            value={stadiumId}
            onChange={setStadiumId}
            getLabel={(stadium: Stadium) => stadium.name}
            placeholder="Search stadiums..."
            strictMatch
          />

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Home Score</label>
              <input
                type="number"
                min="0"
                value={homeScore}
                onChange={(e) => setHomeScore(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Away Score</label>
              <input
                type="number"
                min="0"
                value={awayScore}
                onChange={(e) => setAwayScore(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              className="w-full bg-gray-700 border border-gray-600 rounded p-2.5 text-white focus:outline-none focus:border-green-500"
            >
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">Live / In-Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-700">
            <CancelButton onClick={onClose} />
            <SaveButton type="submit" label="Save Changes" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMatchModal;