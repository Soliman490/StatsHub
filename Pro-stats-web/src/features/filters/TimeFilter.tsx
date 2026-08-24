import React from 'react';

interface TimeFilterProps {
  currentMinute: number;
  setCurrentMinute: (minute: number) => void;
}

const TimeFilter: React.FC<TimeFilterProps> = ({ currentMinute, setCurrentMinute }) => {
  return (
    <div className="flex items-center gap-4 bg-gray-700/50 px-4 py-3 rounded-lg w-full mt-4 border border-gray-600/50">
      <span className="text-gray-300 font-medium whitespace-nowrap w-20">
        {currentMinute === 90 ? 'Full Match' : `Up to ${currentMinute}'`}
      </span>
      
      <input
        type="range"
        min="0"
        max="90"
        value={currentMinute}
        onChange={(e) => setCurrentMinute(Number(e.target.value))}
        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-green-500"
      />
      
      <span className="text-gray-400 text-sm font-bold">90'</span>
    </div>
  );
};

export default TimeFilter;