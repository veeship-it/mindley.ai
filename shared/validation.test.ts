import { describe, expect, it } from 'vitest';
import {
  aiReflectionStructuredSchema,
  checkInInputSchema,
  journalUpdateSchema,
  reflectionApiRequestSchema,
} from './validation';

describe('validation schemas', () => {
  it('validates a multi-emotion check-in and rejects empty emotions', () => {
    const valid = checkInInputSchema.safeParse({
      emotions: ['calm', 'hopeful'],
      intensity: 3,
      energyLevel: 4,
      contextTags: ['Studies or exams'],
      note: 'Taking a quiet pause.',
    });
    expect(valid.success).toBe(true);

    const invalid = checkInInputSchema.safeParse({
      emotions: [],
      intensity: 3,
    });
    expect(invalid.success).toBe(false);
  });

  it('requires explicitConsent=true for AI reflection requests', () => {
    const withoutConsent = reflectionApiRequestSchema.safeParse({
      emotions: ['anxious'],
      userEntry: 'I feel stretched thin with upcoming exams.',
      explicitConsent: false,
    });
    expect(withoutConsent.success).toBe(false);

    const withConsent = reflectionApiRequestSchema.safeParse({
      emotions: ['anxious'],
      userEntry: 'I feel stretched thin with upcoming exams.',
      explicitConsent: true,
    });
    expect(withConsent.success).toBe(true);
  });

  it('validates structured AI output and journal edits', () => {
    const validAi = aiReflectionStructuredSchema.safeParse({
      acknowledgement: 'It makes sense that exam week feels heavy.',
      reflection: 'You are carrying several expectations while feeling short on rest.',
      possibleThemes: ['Possibly feeling stretched between deadlines and rest'],
      gentleQuestion: 'What is one small expectation you could soften tonight?',
      practicalNextSteps: ['Write down one 15-minute starting step for tomorrow.'],
      authorityReminder: 'You remain the authority on your own experience.',
    });
    expect(validAi.success).toBe(true);

    const validEdit = journalUpdateSchema.safeParse({
      title: 'Evening reflection',
      userEntry: 'Updated my thoughts after taking a walk.',
    });
    expect(validEdit.success).toBe(true);
  });
});
