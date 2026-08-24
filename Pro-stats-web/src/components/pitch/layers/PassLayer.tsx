import React from 'react';
import type { MatchEvent } from '../../../types/event.types';

interface PassLayerProps {
  data: MatchEvent[];
}

const PassLayer: React.FC<PassLayerProps> = ({ data }) => {
  // بنفلتر الأحداث عشان نجيب التمريرات بس
  const passes = data.filter(event => event.type === 'pass');

  return (
    // بنستخدم نفس أبعاد الملعب (105 × 68) عشان الإحداثيات تنزل في مكانها بالمللي
    <svg viewBox="0 0 105 68" className="absolute inset-0 w-full h-full pointer-events-none z-20">
      {passes.map((pass) => {
        const isSuccessful = pass.outcome === 'successful';
        // لون أزرق للتمريرة الناجحة، وأحمر للتمريرة المقطوعة
        const color = isSuccessful ? '#3b82f6' : '#ef4444'; 

        return (
          <g key={pass.id}>
            {/* رسم خط التمريرة */}
            {pass.endX !== undefined && pass.endY !== undefined && (
              <line
                x1={pass.startX}
                y1={pass.startY}
                x2={pass.endX}
                y2={pass.endY}
                stroke={color}
                strokeWidth="0.4"
                strokeOpacity="0.8"
                // لو الباصة مقطوعة بنخلي الخط متقطع (Dashed)
                strokeDasharray={isSuccessful ? "none" : "1,1"} 
              />
            )}
            {/* رسم نقطة بداية التمريرة */}
            <circle
              cx={pass.startX}
              cy={pass.startY}
              r="0.7"
              fill={color}
            />
          </g>
        );
      })}
    </svg>
  );
};

export default PassLayer;