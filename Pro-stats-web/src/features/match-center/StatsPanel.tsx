import type { MatchEvent, MatchStats } from '../../types/event.types';
import type { ProcessedStats } from '../../types/match.types';

interface StatsPanelProps {
  events: MatchEvent[];
  homeTeamId: string;
  awayTeamId: string;
  homeTeamName: string;
  awayTeamName: string;
  directStats?: MatchStats;
  processedStats?: ProcessedStats | null;
  selectedTeamId?: string;
}

const StatsPanel: React.FC<StatsPanelProps> = ({
  events,
  homeTeamId,
  awayTeamId,
  homeTeamName,
  awayTeamName,
  directStats,
  processedStats,
  selectedTeamId,
}) => {
  const team1Passes = events.filter((e) => e.type === 'pass' && e.teamId === homeTeamId).length;
  const team2Passes = events.filter((e) => e.type === 'pass' && e.teamId === awayTeamId).length;
  const totalPasses = team1Passes + team2Passes || 1;
  const team1PassesPercentage = Math.round((team1Passes / totalPasses) * 100);
  const team2PassesPercentage = 100 - team1PassesPercentage;

  const team1Shots = events.filter((e) => e.type === 'shot' && e.teamId === homeTeamId).length;
  const team2Shots = events.filter((e) => e.type === 'shot' && e.teamId === awayTeamId).length;
  const totalShots = team1Shots + team2Shots || 1;
  const team1ShotsPercentage = Math.round((team1Shots / totalShots) * 100);
  const team2ShotsPercentage = team1Shots === 0 && team2Shots === 0 ? 0 : 100 - team1ShotsPercentage;

  const team1Possession = team1PassesPercentage;
  const team2Possession = team2PassesPercentage;

  const isHomeOnly = selectedTeamId === homeTeamId;
  const isAwayOnly = selectedTeamId === awayTeamId;
  const isSingleTeamView = isHomeOnly || isAwayOnly;
  const singleTeamName = isHomeOnly ? homeTeamName : awayTeamName;
  const defaultDirect = {
    homeTeam: { fouls: 0, corners: 0, offsides: 0, yellowCards: 0, redCards: 0 },
    awayTeam: { fouls: 0, corners: 0, offsides: 0, yellowCards: 0, redCards: 0 },
  };

  const d = directStats || defaultDirect;

  const advancedStats = [
    {
      label: 'Expected Goals (xG)',
      team1: processedStats?.match?.home?.xG?.toFixed(2) ?? '-',
      team2: processedStats?.match?.away?.xG?.toFixed(2) ?? '-',
    },
    {
      label: 'xA (Expected Assists)',
      team1: processedStats?.match?.home?.xA?.toFixed(2) ?? '-',
      team2: processedStats?.match?.away?.xA?.toFixed(2) ?? '-',
    },
    {
      label: 'Fouls',
      team1: String(d.homeTeam.fouls),
      team2: String(d.awayTeam.fouls),
    },
    {
      label: 'Corners',
      team1: String(d.homeTeam.corners),
      team2: String(d.awayTeam.corners),
    },
    {
      label: 'Offsides',
      team1: String(d.homeTeam.offsides),
      team2: String(d.awayTeam.offsides),
    },
    {
      label: 'Yellow Cards',
      team1: String(d.homeTeam.yellowCards),
      team2: String(d.awayTeam.yellowCards),
    },
    {
      label: 'Red Cards',
      team1: String(d.homeTeam.redCards),
      team2: String(d.awayTeam.redCards),
    },
  ];

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm h-full flex flex-col">
      <h3 className="text-lg font-bold text-white mb-6 border-b border-gray-700 pb-2">Match Statistics</h3>

      <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div>
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            {isSingleTeamView ? (
              <span>{singleTeamName}</span>
            ) : (
              <>
                <span>{homeTeamName}</span>
                <span>Possession</span>
                <span>{awayTeamName}</span>
              </>
            )}
          </div>
          {isSingleTeamView ? (
            <>
              <div className="text-lg font-bold text-white mb-2">
                {isHomeOnly ? team1Possession : team2Possession}% Possession
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 transition-all duration-500 ${isHomeOnly ? 'bg-red-500' : 'bg-blue-500'}`}
                  style={{ width: `${isHomeOnly ? team1Possession : team2Possession}%` }}
                ></div>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-lg font-bold text-white mb-2">
                <span>{team1Possession}%</span>
                <span>{team2Possession}%</span>
              </div>
              <div className="w-full bg-blue-900 rounded-full h-2.5 flex overflow-hidden">
                <div
                  className="bg-red-500 h-2.5 transition-all duration-500"
                  style={{ width: `${team1Possession}%` }}
                ></div>
                <div
                  className="bg-blue-500 h-2.5 transition-all duration-500"
                  style={{ width: `${team2Possession}%` }}
                ></div>
              </div>
            </>
          )}
        </div>

                <div>
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            {isSingleTeamView ? (
              <span className="font-bold text-white">{isHomeOnly ? team1Shots : team2Shots} Shots</span>
            ) : (
              <>
                <span className="font-bold text-white">{team1Shots}</span>
                <span>Shots</span>
                <span className="font-bold text-white">{team2Shots}</span>
              </>
            )}
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2.5 flex overflow-hidden">
            {isSingleTeamView ? (
              <div
                className={`h-2.5 transition-all duration-500 ${isHomeOnly ? 'bg-red-500' : 'bg-blue-500'}`}
                style={{ width: `${isHomeOnly ? team1ShotsPercentage : team2ShotsPercentage}%` }}
              ></div>
            ) : (
              <>
                <div
                  className="bg-red-500 h-2.5 transition-all duration-500"
                  style={{ width: `${team1ShotsPercentage}%` }}
                ></div>
                <div
                  className="bg-blue-500 h-2.5 transition-all duration-500"
                  style={{ width: `${team2ShotsPercentage}%` }}
                ></div>
              </>
            )}
          </div>
        </div>

               <div>
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            {isSingleTeamView ? (
              <span className="font-bold text-white">{isHomeOnly ? team1Passes : team2Passes} Passes</span>
            ) : (
              <>
                <span className="font-bold text-white">{team1Passes}</span>
                <span>Passes</span>
                <span className="font-bold text-white">{team2Passes}</span>
              </>
            )}
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2.5 flex overflow-hidden">
            {isSingleTeamView ? (
              <div
                className={`h-2.5 transition-all duration-500 ${isHomeOnly ? 'bg-red-500' : 'bg-blue-500'}`}
                style={{ width: `${isHomeOnly ? team1PassesPercentage : team2PassesPercentage}%` }}
              ></div>
            ) : (
              <>
                <div
                  className="bg-red-500 h-2.5 transition-all duration-500"
                  style={{ width: `${team1PassesPercentage}%` }}
                ></div>
                <div
                  className="bg-blue-500 h-2.5 transition-all duration-500"
                  style={{ width: `${team2PassesPercentage}%` }}
                ></div>
              </>
            )}
          </div>
        </div>

        <hr className="border-gray-700 my-4" />

                <div className="space-y-3 pt-2">
          {advancedStats.map((stat, index) => (
            <div key={index} className="flex justify-between items-center text-sm">
              {isSingleTeamView ? (
                <>
                  <span className="flex-1 text-left text-gray-400">{stat.label}</span>
                  <span className="w-8 text-right font-bold text-gray-200">
                    {isHomeOnly ? stat.team1 : stat.team2}
                  </span>
                </>
              ) : (
                <>
                  <span className="w-8 text-left font-bold text-gray-200">{stat.team1}</span>
                  <span className="flex-1 text-center text-gray-400">{stat.label}</span>
                  <span className="w-8 text-right font-bold text-gray-200">{stat.team2}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;
