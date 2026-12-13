import { EMOTION_MAP } from '../../shared/emotions';
import { assessSafetyRisk } from '../../shared/safety';
import type { AIReflectionStructured } from '../../shared/types';
import {
  aiReflectionStructuredSchema,
  type ReflectionApiRequest,
} from '../../shared/validation';

const MINDELY_SYSTEM_INSTRUCTION = `You are MINDELY AI, an empathetic, emotionally intelligent self-reflection assistant designed for women and girls.

Core principles you must follow strictly:
1. Respond with warmth, respect, and calm steadiness — never sentimental, patronising, or clinical.
2. Ground your reflection in the user's own words and selected emotional context.
3. Never judge, dismiss, or offer exaggerated toxic positivity.
4. Never pretend to have human feelings, lived human experiences, or consciousness.
5. Never diagnose mental health conditions, prescribe medication, or present yourself as a therapist or medical professional.
6. Never make unsupported psychological claims or treat one check-in as a clinical conclusion.
7. Never pressure the user to disclose more personal information.
8. Present themes gently as possibilities ("It sounds like...", "One possibility might be..."), never as fixed facts.
9. Offer 1 or 2 concise, realistic, low-risk practical next steps tailored to the user's context.
10. Respect cultural, personal, and age-appropriate differences.
11. Keep language concise, natural, and easy to read.
12. Ask at most one gentle clarifying or reflective question.
13. Remind the user that she remains the authority on her own feelings and experience.
14. Encourage appropriate human support (trusted friend, family member, counsellor, or professional) when navigating heavy or persistent strain.

Output strictly valid JSON matching the requested schema.`;

const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    acknowledgement: {
      type: 'STRING',
      description: 'Warm, grounded acknowledgement of what the user shared in 1-2 sentences.',
    },
    reflection: {
      type: 'STRING',
      description:
        'Thoughtful, non-diagnostic reflection mirroring the user’s own words and emotional context in 2-4 sentences.',
    },
    possibleThemes: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description:
        '1 to 3 gentle observations framed explicitly as possibilities, never diagnoses or absolute facts.',
    },
    gentleQuestion: {
      type: 'STRING',
      description: 'One open, low-pressure reflective question.',
    },
    practicalNextSteps: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description: '1 or 2 small, realistic, low-risk next steps.',
    },
    authorityReminder: {
      type: 'STRING',
      description:
        'A brief reminder that the user knows her own experience best and is always free to adjust or disregard any suggestion.',
    },
  },
  required: [
    'acknowledgement',
    'reflection',
    'possibleThemes',
    'gentleQuestion',
    'practicalNextSteps',
    'authorityReminder',
  ],
};

export class GeminiServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 502, code = 'GEMINI_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function buildReflectionUserPrompt(input: ReflectionApiRequest): string {
  const emotionLabels = input.emotions
    .map((id) => EMOTION_MAP[id]?.label ?? id)
    .join(', ');
  const contextText =
    input.contextTags && input.contextTags.length > 0
      ? input.contextTags.join(', ')
      : 'None specified';

  const parts = [
    `Selected emotions: ${emotionLabels}`,
    `Intensity (1-5): ${input.intensity ?? 'Not specified'}`,
    `Energy level (1-5): ${input.energyLevel ?? 'Not specified'}`,
    `Context tags: ${contextText}`,
    `Preferred tone: ${input.preferredTone}`,
    `Perspective attempt: ${input.perspectiveAttempt} (if > 1, offer a fresh angle without repeating clichés)`,
    `User's reflection:\n"""\n${input.userEntry}\n"""`,
  ];

  if (input.followUpQuestion && input.followUpAnswer) {
    parts.push(
      `Optional follow-up prompt answered by user (${input.followUpQuestion}):\n"""\n${input.followUpAnswer}\n"""`,
    );
  }

  return parts.join('\n\n');
}

export function parseGeminiJsonResponse(rawText: string): AIReflectionStructured {
  const trimmed = rawText.trim();
  const withoutFences = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(withoutFences);
  } catch {
    throw new GeminiServiceError(
      'The AI service returned an unreadable response format. Please try again.',
      502,
      'INVALID_JSON',
    );
  }

  const validated = aiReflectionStructuredSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new GeminiServiceError(
      'The AI response did not match the required reflection structure. Please try again.',
      502,
      'SCHEMA_MISMATCH',
    );
  }

  // Ensure generated text itself does not contain harmful/unsafe content
  const combinedText = [
    validated.data.acknowledgement,
    validated.data.reflection,
    validated.data.gentleQuestion,
    ...validated.data.possibleThemes,
    ...validated.data.practicalNextSteps,
  ].join(' ');

  if (assessSafetyRisk(combinedText).isHighRisk) {
    throw new GeminiServiceError(
      'The generated response did not pass safety verification. Please try again or visit Support.',
      502,
      'OUTPUT_SAFETY_BLOCK',
    );
  }

  return validated.data;
}

export async function generateMindelyReflection(
  input: ReflectionApiRequest,
): Promise<{ reflection: AIReflectionStructured; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';

  if (!apiKey) {
    throw new GeminiServiceError(
      'Gemini AI is not configured on this server yet (GEMINI_API_KEY is missing). You can still save your own reflection privately in your journal.',
      503,
      'MISSING_GEMINI_KEY',
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      signal: AbortSignal.timeout(18_000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: MINDELY_SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: buildReflectionUserPrompt(input) }],
          },
        ],
        generationConfig: {
          temperature: input.perspectiveAttempt > 1 ? 0.8 : 0.65,
          maxOutputTokens: 900,
          responseMimeType: 'application/json',
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      }),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'TimeoutError';
    throw new GeminiServiceError(
      isTimeout
        ? 'The AI reflection request timed out. Your words are still safe here — please try again in a moment.'
        : 'Could not reach the AI service right now. Please check your connection and try again.',
      isTimeout ? 504 : 502,
      isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
    );
  }

  if (response.status === 429) {
    throw new GeminiServiceError(
      'The AI reflection service is temporarily busy. Please pause for a few seconds and try again.',
      429,
      'UPSTREAM_RATE_LIMIT',
    );
  }

  if (!response.ok) {
    throw new GeminiServiceError(
      'The AI reflection service could not complete this request right now. Please try again shortly.',
      502,
      'UPSTREAM_FAILURE',
    );
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      finishReason?: string;
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const firstCandidate = data.candidates?.[0];
  const rawText = firstCandidate?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new GeminiServiceError(
      'No reflection text was returned by the AI provider. You can save your entry as-is or try again.',
      502,
      'EMPTY_CANDIDATE',
    );
  }

  return {
    reflection: parseGeminiJsonResponse(rawText),
    model,
  };
}
