import React from 'react';

interface EventFiltersProps {
  activeFilter: string;
  setFilter: (filter: string) => void;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamName: string;
  awayTeamName: string;
}

const EventFilters: React.FC<EventFiltersProps> = ({
  activeFilter,
  setFilter,
  homeTeamId,
  awayTeamId,
  homeTeamName,
  awayTeamName,
}) => {
  // تعريف الأزرار اللي هتظهر
    const filters = [
    { id: 'all', label: 'All Teams' },
    { id: homeTeamId, label: homeTeamName },
    { id: awayTeamId, label: awayTeamName }
  ];

  return (
    <div className="flex gap-2">
      {filters.map(f => (
        <button
          key={f.id}
          onClick={() => setFilter(f.id)}
          className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
            activeFilter === f.id
              ? 'bg-green-600 text-white' // لون الزرار لو هو اللي شغال دلوقتي
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
};

export default EventFilters;