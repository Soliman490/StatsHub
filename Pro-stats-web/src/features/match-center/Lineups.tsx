import React from 'react';
import { useMatchSquads } from '../../hooks/api/useMatchSquads';

interface LineupsProps {
  matchId: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamName: string;
  awayTeamName: string;
}

const Lineups: React.FC<LineupsProps> = ({ matchId, homeTeamId, awayTeamId, homeTeamName, awayTeamName }) => {
  const { data: squads, isLoading } = useMatchSquads(matchId);

  const homeStarters = (squads ?? [])
    .filter((entry) => entry.teamId._id === homeTeamId && entry.isStarting)
    .sort((a, b) => a.shirtNumber - b.shirtNumber);

  const awayStarters = (squads ?? [])
    .filter((entry) => entry.teamId._id === awayTeamId && entry.isStarting)
    .sort((a, b) => a.shirtNumber - b.shirtNumber);

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm flex flex-col h-full mt-6">
      <h3 className="text-lg font-bold text-white mb-6 border-b border-gray-700 pb-2">Lineups</h3>

      {isLoading && <div className="text-green-400 text-sm text-center">Loading lineups...</div>}

      {!isLoading && (squads ?? []).length === 0 && (
        <div className="text-gray-500 text-sm text-center">No lineup data available.</div>
      )}

      {!isLoading && (squads ?? []).length > 0 && (
        <div className="flex gap-4 w-full">
          <div className="flex-1">
            <h4 className="text-md font-semibold text-red-400 mb-3 text-center">{homeTeamName}</h4>
            <ul className="space-y-2">
              {homeStarters.map((entry) => (
                <li key={entry._id} className="flex items-center gap-3 bg-gray-700/30 p-2 rounded">
                  <span className="text-gray-400 font-mono text-sm w-5 text-right">{entry.shirtNumber}</span>
                  <span className="text-gray-200 text-sm font-medium">{entry.playerId.name}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-px bg-gray-700"></div>

          <div className="flex-1">
            <h4 className="text-md font-semibold text-blue-400 mb-3 text-center">{awayTeamName}</h4>
            <ul className="space-y-2">
              {awayStarters.map((entry) => (
                <li key={entry._id} className="flex items-center gap-3 bg-gray-700/30 p-2 rounded">
                  <span className="text-gray-400 font-mono text-sm w-5 text-right">{entry.shirtNumber}</span>
                  <span className="text-gray-200 text-sm font-medium">{entry.playerId.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lineups;