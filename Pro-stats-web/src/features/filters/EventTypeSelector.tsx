import React, { useEffect, useRef, useState } from 'react';
import { EVENT_TYPE_CONFIG } from '../../constants/eventTypes';

interface EventTypeSelectorProps {
  selectedTypes: string[];
  setSelectedTypes: (types: string[]) => void;
}

// Multi-select toggle — any combination of event types can be active at once.
// Same selection semantics as before; only the UI shell is a dropdown now.
const EventTypeSelector: React.FC<EventTypeSelectorProps> = ({ selectedTypes, setSelectedTypes }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleType = (type: string) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const selectAll = () => setSelectedTypes(EVENT_TYPE_CONFIG.map((cfg) => cfg.type));
  const clearAll = () => setSelectedTypes([]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="px-3 py-1.5 text-sm rounded-md font-medium bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors flex items-center gap-1.5"
      >
        <span>Events ({selectedTypes.length})</span>
        <span className={`text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {isOpen && (
        <div className="absolute z-40 mt-2 w-56 bg-gray-800 border border-gray-700 rounded-md shadow-lg p-3">
          <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-700">
            <button
              onClick={selectAll}
              className="text-xs font-medium text-green-400 hover:text-green-300"
            >
              Select All
            </button>
            <button
              onClick={clearAll}
              className="text-xs font-medium text-gray-400 hover:text-gray-300"
            >
              Clear All
            </button>
          </div>

          <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto custom-scrollbar">
            {EVENT_TYPE_CONFIG.map((cfg) => {
              const isChecked = selectedTypes.includes(cfg.type);
              return (
                <label
                  key={cfg.type}
                  className="flex items-center gap-2 text-sm text-gray-300 hover:bg-gray-700 rounded px-1.5 py-1 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleType(cfg.type)}
                    className="accent-green-500"
                  />
                  <span>{cfg.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default EventTypeSelector;