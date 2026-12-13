import React from 'react';
import { EMOTION_MAP } from '../../../shared/emotions';
import type { EmotionId } from '../../../shared/types';

interface EmotionalAtlasVisualProps {
  activeEmotions?: EmotionId[];
  intensity?: number;
  compact?: boolean;
  caption?: string;
}

const LANDMARKS: { id: EmotionId; x: number; y: number; territory: string }[] = [
  { id: 'calm', x: 132, y: 118, territory: 'Stillness Ridge' },
  { id: 'hopeful', x: 268, y: 92, territory: 'Horizon Rise' },
  { id: 'overwhelmed', x: 326, y: 184, territory: 'Tidal Crossing' },
  { id: 'anxious', x: 235, y: 222, territory: 'Restless Current' },
  { id: 'sad', x: 142, y: 236, territory: 'Quiet Valley' },
  { id: 'grateful', x: 196, y: 152, territory: 'Warm Clearing' },
  { id: 'uncertain', x: 292, y: 272, territory: 'Crossroads Pass' },
];

export const EmotionalAtlasVisual: React.FC<EmotionalAtlasVisualProps> = ({
  activeEmotions = ['calm', 'uncertain'],
  intensity = 3,
  compact = false,
  caption,
}) => {
  const primaryEmotion = activeEmotions[0] ? EMOTION_MAP[activeEmotions[0]] : EMOTION_MAP.calm;
  const activeSet = new Set(activeEmotions);

  return (
    <figure className="relative rounded-atlas border border-charcoal/10 bg-white p-4 sm:p-6 shadow-atlas transition-shadow duration-300">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-charcoal/10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-berry">
            The Emotional Atlas
          </p>
          <p className="text-sm font-medium text-charcoal">
            {activeEmotions.length > 0
              ? `Current terrain: ${activeEmotions.map((id) => EMOTION_MAP[id]?.label ?? id).join(', ')}`
              : 'Topography of everyday feelings'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pale-rose border border-blush-deep/60 px-3 py-1 text-xs font-semibold text-berry">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: primaryEmotion.contourColor }}
          />
          Elevation {intensity}/5
        </span>
      </div>

      <svg
        viewBox="0 0 460 320"
        role="img"
        aria-label="Topographic Emotional Atlas map displaying layered contour lines, gentle orbital paths, and emotional territories"
        className={`w-full ${compact ? 'h-56' : 'h-64 sm:h-80'} mt-3`}
      >
        <defs>
          <linearGradient id="atlasRoseBackdrop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFAF8" />
            <stop offset="52%" stopColor="#FFF3F6" />
            <stop offset="100%" stopColor="#FCE4EC" stopOpacity="0.82" />
          </linearGradient>
        </defs>

        <rect width="460" height="320" rx="18" fill="url(#atlasRoseBackdrop)" />

        {/* Subtle cartographic grid lines */}
        <g stroke="#8E174D" strokeOpacity="0.07" strokeWidth="1" strokeDasharray="3 5">
          <line x1="92" y1="20" x2="92" y2="300" />
          <line x1="230" y1="20" x2="230" y2="300" />
          <line x1="368" y1="20" x2="368" y2="300" />
          <line x1="24" y1="106" x2="436" y2="106" />
          <line x1="24" y1="214" x2="436" y2="214" />
        </g>

        {/* Outer organic contour lines */}
        <path
          d="M55 182 C70 86, 175 42, 272 52 C370 62, 418 128, 405 204 C392 276, 294 294, 198 286 C108 278, 42 254, 55 182 Z"
          fill="none"
          stroke="#987D8B"
          strokeOpacity="0.35"
          strokeWidth="1.4"
        />
        <path
          d="M84 176 C96 104, 182 70, 264 78 C346 86, 384 140, 372 198 C360 256, 280 268, 200 262 C126 256, 74 232, 84 176 Z"
          fill="none"
          stroke="#C2185B"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <path
          d="M118 172 C126 122, 194 98, 256 106 C318 114, 348 152, 338 194 C328 234, 266 244, 204 238 C148 232, 112 212, 118 172 Z"
          fill="#FFFFFF"
          fillOpacity="0.65"
          stroke="#E83E8C"
          strokeOpacity="0.4"
          strokeWidth="1.7"
        />
        <path
          d="M154 168 C162 136, 206 124, 246 130 C286 136, 304 160, 296 188 C288 214, 248 220, 208 216 C172 212, 148 196, 154 168 Z"
          fill="none"
          stroke="#8E174D"
          strokeOpacity="0.32"
          strokeWidth="1.5"
        />

        {/* Orbital pathway connecting emotional territories */}
        <path
          d="M132 118 Q200 144 196 152 T268 92 Q318 135 326 184 T235 222 Q180 232 142 236"
          fill="none"
          stroke="#8E174D"
          strokeOpacity="0.28"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />

        {/* Emotional territories / waypoints */}
        {LANDMARKS.map((landmark) => {
          const isSelected = activeSet.has(landmark.id);
          const emotion = EMOTION_MAP[landmark.id];
          return (
            <g key={landmark.id} transform={`translate(${landmark.x}, ${landmark.y})`}>
              {isSelected && (
                <circle
                  r={12 + intensity * 1.5}
                  fill="#E83E8C"
                  fillOpacity="0.16"
                  stroke="#C2185B"
                  strokeOpacity="0.55"
                  strokeWidth="1.1"
                />
              )}
              <circle
                r={isSelected ? 6 : 4}
                fill={isSelected ? '#C2185B' : '#FFFFFF'}
                stroke={isSelected ? '#8E174D' : '#987D8B'}
                strokeWidth={isSelected ? 2 : 1.5}
              />
              <text
                x="10"
                y="-6"
                fill={isSelected ? '#8E174D' : '#241A20'}
                fontSize="10.5"
                fontWeight={isSelected ? '700' : '500'}
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {emotion.label}
              </text>
              <text
                x="10"
                y="7"
                fill="#5A4651"
                fontSize="8.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {landmark.territory}
              </text>
            </g>
          );
        })}

        {/* Compass rose indicator */}
        <g transform="translate(412, 52)">
          <circle r="14" fill="#FFFFFF" fillOpacity="0.92" stroke="#8E174D" strokeOpacity="0.22" />
          <path d="M0 -9 L3 0 L0 9 L-3 0 Z" fill="#8E174D" fillOpacity="0.82" />
          <circle r="2.3" fill="#E83E8C" />
        </g>
      </svg>

      {caption && (
        <figcaption className="mt-3 text-xs leading-relaxed text-ink-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
