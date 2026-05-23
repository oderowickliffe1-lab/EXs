import React from 'react';

interface ExsLogoProps {
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
}

export default function ExsLogo({ size = 'medium', showLabel = true }: ExsLogoProps) {
  const dimensions = {
    small: { container: 'h-10 w-10', svg: 'w-10 h-10', text: 'text-[11px]', offset: 'top-[26%]' },
    medium: { container: 'h-20 w-20', svg: 'w-20 h-20', text: 'text-[22px]', offset: 'top-[30%]' },
    large: { container: 'h-32 w-32', svg: 'w-32 h-32', text: 'text-[36px]', offset: 'top-[32%]' }
  }[size];

  return (
    <div className={`relative flex flex-col items-center justify-center select-none font-sans ${dimensions.container}`}>
      {/* SVG Container holding the broken heart halves */}
      <svg
        viewBox="0 0 100 100"
        className={`${dimensions.svg} text-rose-500 fill-none filter drop-shadow-[0_0_10px_rgba(225,29,72,0.6)]`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Left Broken Heart Half - shifted slightly left */}
        <path
          d="M 50 82 L 43.5 76 C 24.5 59 12 48 12 35 C 12 24.5 20.2 16 30.5 16 C 36.2 16 41.8 19 45 23.5 L 50 30 L 48 40 L 53 50 L 46 62 L 52 74 Z"
          className="stroke-rose-600 fill-rose-950/20"
          strokeWidth="3.5"
          transform="translate(-3, 0)"
        />

        {/* Right Broken Heart Half - shifted slightly right */}
        <path
          d="M 50 30 L 55 23.5 C 58.2 19 63.8 16 69.5 16 C 79.8 16 88 24.5 88 35 C 88 48 75.5 59 56.5 76 L 50 82 L 52 74 L 46 62 L 53 50 L 48 40 Z"
          className="stroke-rose-600 fill-rose-950/20"
          strokeWidth="3.5"
          transform="translate(3, 0)"
        />
      </svg>

      {/* cursive label "ex's" layered inside the heart cavity */}
      {showLabel && (
        <div className={`absolute ${dimensions.offset} w-full text-center pointer-events-none select-none`}>
          <h1 className={`${dimensions.text} font-bold tracking-tight text-white leading-none`}
              style={{ 
                fontFamily: "'Dancing Script', cursive, sans-serif",
                textShadow: '0 2px 10px rgba(0,0,0,0.95), 0 0 12px rgba(220,38,38,0.85)'
              }}>
            ex’s
          </h1>
        </div>
      )}
    </div>
  );
}

