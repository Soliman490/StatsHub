import { useState } from 'react';
import SoccerPitch from '../components/pitch/layers/SoccerPitch';
import PassLayer from '../components/pitch/layers/PassLayer';
import ShotLayer from '../components/pitch/layers/ShotLayer';
import StatsPanel from '../features/match-center/StatsPanel';
import EventFilters from '../features/filters/EventFilters';
import EventTypeSelector from '../features/filters/EventTypeSelector';
import GenericEventLayer from '../components/pitch/layers/GenericEventLayer';
import { EVENT_TYPE_CONFIG, DEFAULT_SELECTED_EVENT_TYPES } from '../constants/eventTypes';
import TimeFilter from '../features/filters/TimeFilter';
import MatchMomentum from '../features/match-center/MatchMomentum';
import Lineups from '../features/match-center/Lineups';
import { useParams } from 'react-router-dom';
import { useMatch } from '../hooks/api/useMatches';
import { useMatchEvents, useMatchStats } from '../hooks/api/useEvents';
import { mapEventsToMatchEvents } from '../utils/mapEvents';

  const MatchCenterPage = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [currentMinute, setCurrentMinute] = useState(90);
  const [selectedEventTypes, setSelectedEventTypes] = useState<string[]>(DEFAULT_SELECTED_EVENT_TYPES);

  const { id } = useParams<{ id: string }>(); 
  const { data: match, isLoading, error } = useMatch(id);
  const { data: rawEvents } = useMatchEvents(id);
  const { data: directStats } = useMatchStats(id);

  const matchEvents = rawEvents ? mapEventsToMatchEvents(rawEvents) : [];

  const homeTeamId = match?.homeTeamId?._id?.toString() ?? '';
  const awayTeamId = match?.awayTeamId?._id?.toString() ?? '';

  const filteredEvents = matchEvents.filter((event) => {
    const passTeamCheck =
      activeFilter === 'all' ||
      (activeFilter === homeTeamId && event.teamId === homeTeamId) ||
      (activeFilter === awayTeamId && event.teamId === awayTeamId);

        const passTimeCheck = event.minute <= currentMinute;

    return passTeamCheck && passTimeCheck;
  });

  // Pitch rendering respects the event-type toggle; StatsPanel intentionally
  // keeps using `filteredEvents` (team/time only) so stats aren't affected
  // by which event types happen to be visually toggled on.
  const pitchEvents = filteredEvents.filter((event) => selectedEventTypes.includes(event.type));
  const otherEventTypeConfigs = EVENT_TYPE_CONFIG.filter(
    (cfg) => cfg.type !== 'pass' && cfg.type !== 'shot' && selectedEventTypes.includes(cfg.type)
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-sm">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-white">Match Center</h1>
          {isLoading && <span className="text-green-400 text-sm">Loading match...</span>}
          {error && <span className="text-red-400 text-sm">Failed to load match</span>}
        </div>

        {match && (
          <>
            <div className="flex justify-center gap-4 text-gray-400 font-medium">
              <span>{match.homeTeamId?.name ?? 'Unknown'}</span>
              <span className="text-green-400 font-bold text-lg">
                {match.score?.home ?? '-'} - {match.score?.away ?? '-'}
              </span>
              <span>{match.awayTeamId?.name ?? 'Unknown'}</span>
            </div>

            <div className="flex justify-center gap-6 text-xs text-gray-500">
              {match.date && <span>📅 {new Date(match.date).toLocaleDateString('en-GB')}</span>}
              {match.stadiumId?.name && <span>📍 {match.stadiumId.name}</span>}
              {match.refereeId?.name && <span>🧑‍⚖️ {match.refereeId.name}</span>}
            </div>
          </>
        )}
      </header>

      {match && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <main className="xl:col-span-2 bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm flex flex-col">
                            <div className="flex justify-between items-center mb-2 flex-wrap gap-3">
                <h2 className="text-gray-300 font-semibold">Pitch View</h2>
                <div className="flex flex-wrap items-center gap-3">
                  <EventTypeSelector
                    selectedTypes={selectedEventTypes}
                    setSelectedTypes={setSelectedEventTypes}
                  />
                  <EventFilters
                    activeFilter={activeFilter}
                    setFilter={setActiveFilter}
                    homeTeamId={homeTeamId}
                    awayTeamId={awayTeamId}
                    homeTeamName={match.homeTeamId?.name ?? 'Home'}
                    awayTeamName={match.awayTeamId?.name ?? 'Away'}
                  />
                </div>
              </div>

              <TimeFilter currentMinute={currentMinute} setCurrentMinute={setCurrentMinute} />

                            <div className="w-full mt-6">
                <SoccerPitch>
                  <PassLayer data={pitchEvents} />
                  <ShotLayer data={pitchEvents} />
                  <GenericEventLayer data={pitchEvents} types={otherEventTypeConfigs} />
                </SoccerPitch>
              </div>
            </main>

            <aside className="xl:col-span-1 flex flex-col">
                            <StatsPanel
                events={filteredEvents}
                homeTeamId={homeTeamId}
                awayTeamId={awayTeamId}
                homeTeamName={match.homeTeamId?.name ?? 'Home'}
                awayTeamName={match.awayTeamId?.name ?? 'Away'}
                directStats={directStats}
                processedStats={match.processedStats}
                selectedTeamId={activeFilter}
              />
              <Lineups
                matchId={match._id}
                homeTeamId={homeTeamId}
                awayTeamId={awayTeamId}
                homeTeamName={match.homeTeamId?.name ?? 'Home'}
                awayTeamName={match.awayTeamId?.name ?? 'Away'}
              />
            </aside>
          </div>

          <div className="w-full">
            <MatchMomentum
              data={match.processedStats?.momentum}
              homeTeamName={match.homeTeamId?.name ?? 'Home'}
              awayTeamName={match.awayTeamId?.name ?? 'Away'}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default MatchCenterPage;