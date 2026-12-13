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
  { id: 'calm', x: 138, y: 120, territory: 'Stillness Ridge' },
  { id: 'hopeful', x: 268, y: 95, territory: 'Horizon Rise' },
  { id: 'overwhelmed', x: 325, y: 185, territory: 'Tidal Crossing' },
  { id: 'anxious', x: 235, y: 220, territory: 'Restless Current' },
  { id: 'sad', x: 145, y: 235, territory: 'Quiet Valley' },
  { id: 'grateful', x: 195, y: 152, territory: 'Warm Clearing' },
  { id: 'uncertain', x: 288, y: 270, territory: 'Crossroads Pass' },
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
    <figure className="relative rounded-atlas border border-aubergine/10 bg-white p-4 sm:p-6 shadow-atlas">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-aubergine/10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            The Emotional Atlas
          </p>
          <p className="text-sm font-medium text-aubergine">
            {activeEmotions.length > 0
              ? `Current terrain: ${activeEmotions.map((id) => EMOTION_MAP[id]?.label ?? id).join(', ')}`
              : 'Topography of everyday feelings'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory-warm px-3 py-1 text-xs font-medium text-aubergine">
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
          <linearGradient id="atlasBackdrop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8F5F0" />
            <stop offset="55%" stopColor="#EDE8F4" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#DFE6DB" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        <rect width="460" height="320" rx="18" fill="url(#atlasBackdrop)" />

        {/* Subtle cartographic grid lines */}
        <g stroke="#30243D" strokeOpacity="0.06" strokeWidth="1" strokeDasharray="3 5">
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
          stroke="#30243D"
          strokeOpacity="0.16"
          strokeWidth="1.4"
        />
        <path
          d="M84 176 C96 104, 182 70, 264 78 C346 86, 384 140, 372 198 C360 256, 280 268, 200 262 C126 256, 74 232, 84 176 Z"
          fill="none"
          stroke="#A8B6A0"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
        <path
          d="M118 172 C126 122, 194 98, 256 106 C318 114, 348 152, 338 194 C328 234, 266 244, 204 238 C148 232, 112 212, 118 172 Z"
          fill="#FFFFFF"
          fillOpacity="0.55"
          stroke="#DCD2E8"
          strokeWidth="1.8"
        />
        <path
          d="M154 168 C162 136, 206 124, 246 130 C286 136, 304 160, 296 188 C288 214, 248 220, 208 216 C172 212, 148 196, 154 168 Z"
          fill="none"
          stroke="#C96E54"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />

        {/* Orbital pathway connecting territories */}
        <path
          d="M138 120 Q204 145 195 152 T268 95 Q318 135 325 185 T235 220 Q180 232 145 235"
          fill="none"
          stroke="#30243D"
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
                  r={12 + intensity * 1.4}
                  fill="#C96E54"
                  fillOpacity="0.14"
                  stroke="#C96E54"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
              )}
              <circle
                r={isSelected ? 6 : 4}
                fill={isSelected ? '#C96E54' : '#FFFFFF'}
                stroke="#30243D"
                strokeWidth={isSelected ? 2 : 1.4}
              />
              <text
                x="10"
                y="-6"
                fill="#30243D"
                fontSize="10.5"
                fontWeight={isSelected ? '600' : '500'}
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {emotion.label}
              </text>
              <text
                x="10"
                y="7"
                fill="#57505E"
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
          <circle r="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#30243D" strokeOpacity="0.2" />
          <path d="M0 -9 L3 0 L0 9 L-3 0 Z" fill="#30243D" fillOpacity="0.7" />
          <circle r="2.2" fill="#C96E54" />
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
