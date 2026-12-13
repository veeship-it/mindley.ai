import { z } from 'zod';
import { EMOTION_CATALOG } from './emotions';
import type { EmotionId } from './types';

const emotionIds = EMOTION_CATALOG.map((item) => item.id) as [EmotionId, ...EmotionId[]];

export const emotionIdSchema = z.enum(emotionIds);

export const checkInInputSchema = z.object({
  emotions: z
    .array(emotionIdSchema)
    .min(1, 'Please select at least one feeling that resonates right now.')
    .max(5, 'You can choose up to 5 feelings for a check-in.'),
  otherEmotion: z
    .string()
    .trim()
    .max(60, 'Please keep your custom feeling label under 60 characters.')
    .optional(),
  intensity: z.number().int().min(1).max(5),
  energyLevel: z.number().int().min(1).max(5).optional(),
  contextTags: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
  note: z
    .string()
    .trim()
    .max(1000, 'Please keep your check-in note under 1,000 characters.')
    .optional(),
});

export const reflectionApiRequestSchema = z.object({
  emotions: z.array(emotionIdSchema).min(1).max(5),
  intensity: z.number().int().min(1).max(5).optional(),
  energyLevel: z.number().int().min(1).max(5).optional(),
  contextTags: z.array(z.string().trim().max(40)).max(6).optional(),
  userEntry: z
    .string()
    .trim()
    .min(10, 'Please share a few words (at least 10 characters) before requesting a reflection.')
    .max(3000, 'Please keep your reflection under 3,000 characters.'),
  followUpQuestion: z.string().trim().max(300).optional(),
  followUpAnswer: z.string().trim().max(1500).optional(),
  explicitConsent: z.literal(true, {
    errorMap: () => ({
      message: 'Explicit consent is required before sending your reflection to the AI service.',
    }),
  }),
  preferredTone: z.enum(['gentle', 'concise', 'structured']).default('gentle'),
  perspectiveAttempt: z.number().int().min(1).max(5).default(1),
});

export const aiReflectionStructuredSchema = z.object({
  acknowledgement: z.string().trim().min(8).max(500),
  reflection: z.string().trim().min(15).max(1200),
  possibleThemes: z.array(z.string().trim().min(3).max(200)).min(1).max(4),
  gentleQuestion: z.string().trim().min(8).max(350),
  practicalNextSteps: z.array(z.string().trim().min(5).max(240)).min(1).max(2),
  authorityReminder: z.string().trim().min(8).max(320),
});

export const journalUpdateSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(120),
  userEntry: z.string().trim().min(5, 'Reflection text cannot be empty.').max(4000),
  selectedNextStep: z.string().trim().max(260).optional(),
});

export const preferencesUpdateSchema = z.object({
  displayName: z.string().trim().min(1, 'Display name is required.').max(60),
  aiConsentDefault: z.boolean(),
  saveCheckInsByDefault: z.boolean(),
  regionHint: z.string().trim().max(80),
  preferredTone: z.enum(['gentle', 'concise', 'structured']),
});

export type CheckInInput = z.infer<typeof checkInInputSchema>;
export type ReflectionApiRequest = z.infer<typeof reflectionApiRequestSchema>;
export type JournalUpdateInput = z.infer<typeof journalUpdateSchema>;
export type PreferencesUpdateInput = z.infer<typeof preferencesUpdateSchema>;
