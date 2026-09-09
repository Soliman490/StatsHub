import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { MomentumPoint } from '../../types/event.types';

interface MatchMomentumProps {
  data?: MomentumPoint[];
  homeTeamName: string;
  awayTeamName: string;
}

const MatchMomentum: React.FC<MatchMomentumProps> = ({
  data,
  homeTeamName,
  awayTeamName,
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm w-full h-80 flex items-center justify-center text-gray-400">
        No momentum data available.
      </div>
    );
  }

  const chartData = data.map((d) => ({
    minute: d.startMinute,
    [homeTeamName]: d.homePossession,
    [awayTeamName]: d.awayPossession,
  }));

  return (
    <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-sm w-full h-80 flex flex-col">
      <h3 className="text-lg font-bold text-white mb-4 border-b border-gray-700 pb-2">
        Match Momentum (Attacking Threat)
      </h3>

      <div className="flex-1 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorHome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorAway" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
            <XAxis dataKey="minute" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
            <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                borderColor: '#374151',
                color: '#fff',
              }}
              itemStyle={{ color: '#fff' }}
            />
            <Area
              type="monotone"
              dataKey={homeTeamName}
              stroke="#ef4444"
              fillOpacity={1}
              fill="url(#colorHome)"
            />
            <Area
              type="monotone"
              dataKey={awayTeamName}
              stroke="#3b82f6"
              fillOpacity={1}
              fill="url(#colorAway)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MatchMomentum;
