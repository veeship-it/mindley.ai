import type { EmotionDefinition, EmotionId } from './types';

export const EMOTION_CATALOG: EmotionDefinition[] = [
  {
    id: 'calm',
    label: 'Calm',
    tone: 'grounding',
    contourColor: '#A8B6A0',
    description: 'Steady, settled, or breathing with a little more room.',
  },
  {
    id: 'hopeful',
    label: 'Hopeful',
    tone: 'bright',
    contourColor: '#A8B6A0',
    description: 'Sensing possibility or a quiet shift toward lighter ground.',
  },
  {
    id: 'happy',
    label: 'Happy',
    tone: 'bright',
    contourColor: '#C96E54',
    description: 'Warmth, ease, or genuine brightness in your day.',
  },
  {
    id: 'grateful',
    label: 'Grateful',
    tone: 'grounding',
    contourColor: '#A8B6A0',
    description: 'Noticing care, small comforts, or something steady around you.',
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    tone: 'heavy',
    contourColor: '#30243D',
    description: 'Carrying too many demands or feelings at once.',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    tone: 'heavy',
    contourColor: '#C96E54',
    description: 'Restless, on edge, or bracing for what comes next.',
  },
  {
    id: 'sad',
    label: 'Sad',
    tone: 'heavy',
    contourColor: '#DCD2E8',
    description: 'Heavy-hearted, tender, or feeling the weight of a loss or letdown.',
  },
  {
    id: 'frustrated',
    label: 'Frustrated',
    tone: 'heavy',
    contourColor: '#C96E54',
    description: 'Blocked, unheard, or stretched past your patience.',
  },
  {
    id: 'exhausted',
    label: 'Exhausted',
    tone: 'heavy',
    contourColor: '#30243D',
    description: 'Low on physical, mental, or emotional reserves.',
  },
  {
    id: 'uncertain',
    label: 'Uncertain',
    tone: 'navigating',
    contourColor: '#DCD2E8',
    description: 'Standing at a crossroads without clear footing yet.',
  },
  {
    id: 'lonely',
    label: 'Lonely',
    tone: 'heavy',
    contourColor: '#DCD2E8',
    description: 'Missing closeness, understanding, or someone in your corner.',
  },
  {
    id: 'other',
    label: 'Other',
    tone: 'navigating',
    contourColor: '#A8B6A0',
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
