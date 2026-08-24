import React from 'react';

interface SoccerPitchProps {
  children?: React.ReactNode;
}

const SoccerPitch: React.FC<SoccerPitchProps> = ({ children }) => {
  return (
    <div 
      className="relative w-full max-w-4xl mx-auto bg-[#2b664a] border-2 border-white/80 rounded-sm overflow-hidden shadow-lg" 
      style={{ aspectRatio: '105/68' }}
    >
      <svg viewBox="0 0 105 68" className="absolute inset-0 w-full h-full pointer-events-none">
        <g className="stroke-white/60 fill-none stroke-[0.3]">
          <line x1="52.5" y1="0" x2="52.5" y2="68" />
          
          <circle cx="52.5" cy="34" r="9.15" />
          <circle cx="52.5" cy="34" r="0.4" className="fill-white/60" />

          <rect x="0" y="13.84" width="16.5" height="40.32" />
          <rect x="0" y="24.84" width="5.5" height="18.32" />
          <circle cx="11" cy="34" r="0.4" className="fill-white/60" />
          <path d="M 16.5 26.68 A 9.15 9.15 0 0 1 16.5 41.32" />

          <rect x="88.5" y="13.84" width="16.5" height="40.32" />
          <rect x="99.5" y="24.84" width="5.5" height="18.32" />
          <circle cx="94" cy="34" r="0.4" className="fill-white/60" />
          <path d="M 88.5 26.68 A 9.15 9.15 0 0 0 88.5 41.32" />
        </g>
      </svg>

      <div className="absolute inset-0 w-full h-full z-10">
        {children}
      </div>
    </div>
  );
};

// السطر ده هو اللي كان ناقص وعامل المشكلة
export default SoccerPitch;