export type EmotionId =
  | 'calm'
  | 'hopeful'
  | 'happy'
  | 'overwhelmed'
  | 'anxious'
  | 'sad'
  | 'frustrated'
  | 'exhausted'
  | 'uncertain'
  | 'lonely'
  | 'grateful'
  | 'other';

export type EmotionTone = 'grounding' | 'bright' | 'heavy' | 'navigating';

export interface EmotionDefinition {
  id: EmotionId;
  label: string;
  tone: EmotionTone;
  contourColor: string;
  description: string;
}

export interface CheckInRecord {
  id: string;
  userId: string;
  emotions: EmotionId[];
  otherEmotion?: string;
  intensity: number; // 1 to 5
  energyLevel?: number; // 1 to 5
  contextTags: string[];
  note?: string;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface AIReflectionStructured {
  acknowledgement: string;
  reflection: string;
  possibleThemes: string[];
  gentleQuestion: string;
  practicalNextSteps: string[];
  authorityReminder: string;
}

export interface ReflectionRecord {
  id: string;
  userId: string;
  checkInId?: string;
  emotions: EmotionId[];
  title: string;
  userEntry: string;
  followUpQuestion?: string;
  followUpAnswer?: string;
  aiConsentGiven: boolean;
  aiResponse?: AIReflectionStructured;
  safetyTriggered: boolean;
  selectedNextStep?: string;
  perspectiveCount: number;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export type ActivityCategory =
  | 'breathing'
  | 'grounding'
  | 'journaling'
  | 'self-compassion'
  | 'reflection'
  | 'rest'
  | 'academic-work';

export interface WellnessActivity {
  id: string;
  title: string;
  category: ActivityCategory;
  categoryLabel: string;
  purpose: string;
  durationMinutes: number;
  interactiveType: 'breathing-pacer' | 'grounding-54321' | 'guided-steps' | 'prompt-reflection';
  instructions: string[];
  gentleNote: string;
}

export interface SavedActivityRecord {
  id: string;
  userId: string;
  activityId: string;
  title: string;
  category: ActivityCategory;
  completedAt: string;
  note?: string;
  isSample?: boolean;
}

export interface UserPreferences {
  userId: string;
  displayName: string;
  aiConsentDefault: boolean;
  saveCheckInsByDefault: boolean;
  regionHint: string;
  preferredTone: 'gentle' | 'concise' | 'structured';
  updatedAt: string;
}

export type SafetyCategory = 'self_harm' | 'immediate_danger' | 'abuse' | 'none';

export interface SafetyAssessment {
  isHighRisk: boolean;
  matchedCategory: SafetyCategory;
  uncertaintyFlag: boolean;
  rationale: string;
}

export interface ReflectionApiResponse {
  status: 'ok' | 'safety_intervention';
  reflection?: AIReflectionStructured;
  safety?: {
    category: SafetyCategory;
    message: string;
    immediateSteps: string[];
    supportPathways: string[];
    platformLimitations: string;
  };
  provider: 'gemini' | 'safety-guard';
  model?: string;
}
