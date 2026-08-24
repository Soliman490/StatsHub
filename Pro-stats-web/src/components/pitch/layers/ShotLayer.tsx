import React from 'react';
import type { MatchEvent } from '../../../types/event.types';

interface ShotLayerProps {
  data: MatchEvent[];
}

const ShotLayer: React.FC<ShotLayerProps> = ({ data }) => {
  // بنفلتر الأحداث عشان نجيب التسديدات بس
  const shots = data.filter(event => event.type === 'shot');

  return (
    <svg viewBox="0 0 105 68" className="absolute inset-0 w-full h-full pointer-events-none z-30">
      {shots.map((shot) => {
        // لو التسديدة ناجحة (هدف) هنديها لون دهبي، لو ضاعت لون برتقالي
        const isGoal = shot.outcome === 'successful';
        const color = isGoal ? '#fbbf24' : '#f97316'; 

        return (
          <g key={shot.id}>
            {/* رسم خط التسديدة */}
            {shot.endX !== undefined && shot.endY !== undefined && (
              <line
                x1={shot.startX}
                y1={shot.startY}
                x2={shot.endX}
                y2={shot.endY}
                stroke={color}
                strokeWidth="0.6" // أسمك من التمريرة
                strokeOpacity="0.9"
              />
            )}
            {/* رسم نقطة التسديد (مكان اللاعب) بلون أبيض عشان تبان */}
            <circle
              cx={shot.startX}
              cy={shot.startY}
              r="0.9"
              fill="#ffffff"
              stroke={color}
              strokeWidth="0.3"
            />
          </g>
        );
      })}
    </svg>
  );
};

export default ShotLayer;