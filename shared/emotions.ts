import type { EmotionDefinition, EmotionId } from './types';

export const EMOTION_CATALOG: EmotionDefinition[] = [
  {
    id: 'calm',
    label: 'Calm',
    tone: 'grounding',
    contourColor: '#987D8B',
    description: 'Steady, settled, or breathing with a little more room.',
  },
  {
    id: 'hopeful',
    label: 'Hopeful',
    tone: 'bright',
    contourColor: '#E83E8C',
    description: 'Sensing possibility or a quiet shift toward lighter ground.',
  },
  {
    id: 'happy',
    label: 'Happy',
    tone: 'bright',
    contourColor: '#C2185B',
    description: 'Warmth, ease, or genuine brightness in your day.',
  },
  {
    id: 'grateful',
    label: 'Grateful',
    tone: 'grounding',
    contourColor: '#8E174D',
    description: 'Noticing care, small comforts, or something steady around you.',
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    tone: 'heavy',
    contourColor: '#241A20',
    description: 'Carrying too many demands or feelings at once.',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    tone: 'heavy',
    contourColor: '#C2185B',
    description: 'Restless, on edge, or bracing for what comes next.',
  },
  {
    id: 'sad',
    label: 'Sad',
    tone: 'heavy',
    contourColor: '#987D8B',
    description: 'Heavy-hearted, tender, or feeling the weight of a loss or letdown.',
  },
  {
    id: 'frustrated',
    label: 'Frustrated',
    tone: 'heavy',
    contourColor: '#8E174D',
    description: 'Blocked, unheard, or stretched past your patience.',
  },
  {
    id: 'exhausted',
    label: 'Exhausted',
    tone: 'heavy',
    contourColor: '#241A20',
    description: 'Low on physical, mental, or emotional reserves.',
  },
  {
    id: 'uncertain',
    label: 'Uncertain',
    tone: 'navigating',
    contourColor: '#E83E8C',
    description: 'Standing at a crossroads without clear footing yet.',
  },
  {
    id: 'lonely',
    label: 'Lonely',
    tone: 'heavy',
    contourColor: '#987D8B',
    description: 'Missing closeness, understanding, or someone in your corner.',
  },
  {
    id: 'other',
    label: 'Other',
    tone: 'navigating',
    contourColor: '#C2185B',
    description: 'Something layered or unnamed that fits your own words best.',
  },
];

export const EMOTION_MAP: Record<EmotionId, EmotionDefinition> = EMOTION_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EmotionId, EmotionDefinition>,
);

export const CONTEXT_TAG_OPTIONS: string[] = [
  'Studies or exams',
  'Work pressure',
  'Family',
  'Relationships',
  'Friendships',
  'Health or rest',
  'Future decisions',
  'Social expectations',
  'Just a quiet moment',
];

export const INTENSITY_LABELS: Record<number, string> = {
  1: 'Very faint',
  2: 'Noticeable',
  3: 'Present',
  4: 'Strong',
  5: 'Very intense',
};

export const ENERGY_LABELS: Record<number, string> = {
  1: 'Depleted',
  2: 'Low',
  3: 'Moderate',
  4: 'Steady',
  5: 'Energised',
};
