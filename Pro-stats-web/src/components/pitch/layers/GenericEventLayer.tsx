import React from 'react';
import type { MatchEvent } from '../../../types/event.types';
import type { EventTypeConfig } from '../../../constants/eventTypes';

interface GenericEventLayerProps {
  data: MatchEvent[];
  types: EventTypeConfig[];
}

// Renders any non-pass/non-shot event type using its configured color.
// Pass/Shot keep their own dedicated layers (PassLayer, ShotLayer) unchanged.
const GenericEventLayer: React.FC<GenericEventLayerProps> = ({ data, types }) => {
  const colorByType = new Map(types.map((t) => [t.type, t.color]));
  const activeTypes = new Set(types.map((t) => t.type));

  const events = data.filter((event) => activeTypes.has(event.type));

  return (
    <svg viewBox="0 0 105 68" className="absolute inset-0 w-full h-full pointer-events-none z-25">
      {events.map((event) => {
        const color = colorByType.get(event.type) ?? '#ffffff';
        const isSuccessful = event.outcome === 'successful';

        return (
          <g key={event.id}>
            {event.endX !== undefined && event.endY !== undefined && (
              <line
                x1={event.startX}
                y1={event.startY}
                x2={event.endX}
                y2={event.endY}
                stroke={color}
                strokeWidth="0.4"
                strokeOpacity="0.8"
                strokeDasharray={isSuccessful ? 'none' : '1,1'}
              />
            )}
            <circle
              cx={event.startX}
              cy={event.startY}
              r="0.7"
              fill={color}
              stroke={isSuccessful ? 'none' : '#ffffff'}
              strokeWidth={isSuccessful ? 0 : 0.2}
            />
          </g>
        );
      })}
    </svg>
  );
};

export default GenericEventLayer;