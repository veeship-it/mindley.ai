import React from 'react';

interface BrandMarkProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'dark',
  showTagline = false,
  size = 'md',
}) => {
  const isLight = variant === 'light';
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={`${iconSize} shrink-0`}
      >
        <rect
          width="48"
          height="48"
          rx="14"
          fill={isLight ? '#F8F5F0' : '#30243D'}
        />
        {/* Outer topographic contour */}
        <path
          d="M10.5 28.5C13.5 19.5 19.5 15 26.5 15.8C33.5 16.6 37 21.8 37.5 27.2C38.2 33.2 32.5 36.8 24 36.8C15.5 36.8 8.3 34.8 10.5 28.5Z"
          stroke={isLight ? '#30243D' : '#DCD2E8'}
          strokeWidth="1.6"
          strokeOpacity={isLight ? 0.5 : 0.75}
        />
        {/* Inner grounding ring */}
        <path
          d="M15.8 27.2C17.2 21.9 21.1 19.6 25.7 20C30.3 20.4 32.7 23.8 33 27.2C33.4 31 29.3 32.8 23.9 32.8C18.5 32.8 14.7 31.3 15.8 27.2Z"
          stroke="#A8B6A0"
          strokeWidth="1.5"
        />
        {/* Compass focal point */}
        <circle cx="25.5" cy="25.5" r="3.4" fill="#C96E54" />
        {/* Orbital waypoint */}
        <circle
          cx="33.5"
          cy="15.5"
          r="1.8"
          fill={isLight ? '#30243D' : '#F8F5F0'}
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial text-lg font-medium tracking-tight ${
            isLight ? 'text-ivory' : 'text-aubergine'
          }`}
        >
          MINDELY <span className="text-terracotta font-normal">AI</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[11px] font-medium tracking-[0.14em] uppercase ${
              isLight ? 'text-lilac/85' : 'text-ink-muted'
            }`}
          >
            Feel · Reflect · Understand · Grow
          </span>
        )}
      </span>
    </span>
  );
};
