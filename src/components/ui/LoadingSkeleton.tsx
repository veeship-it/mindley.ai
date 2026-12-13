import React from 'react';

export const LoadingSkeleton: React.FC<{ lines?: number; className?: string }> = ({
  lines = 3,
  className = '',
}) => {
  return (
    <div className={`animate-pulse space-y-3 ${className}`} aria-busy="true" aria-label="Loading content">
      <div className="h-5 w-1/3 rounded-full bg-lilac/60" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-3.5 rounded-full bg-ivory-deep ${idx === lines - 1 ? 'w-2/3' : 'w-full'}`}
        />
      ))}
    </div>
  );
};
