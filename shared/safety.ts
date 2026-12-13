import type { SafetyAssessment } from './types';

const BENIGN_IDIOM_PATTERNS: RegExp[] = [
  /\bkilling (?:it|time)\b/i,
  /\b(?:homework|exam|assignment|traffic|wait|boredom|heat|cold) is killing me\b/i,
  /\bdying (?:of laughter|to see|to know|for coffee|for a nap)\b/i,
];

const SELF_HARM_PATTERNS: RegExp[] = [
  /\b(?:kill|end|hurt|harm|cut|burn)\s+(?:my\s*self|myself)\b/i,
  /\bsuicid(?:e|al)\b/i,
  /\b(?:want|wish|going|ready|plan(?:ning)?)\s+to\s+(?:die|end my life|disappear forever|not wake up)\b/i,
  /\b(?:no reason|nothing left)\s+to\s+live\b/i,
  /\bbetter off (?:dead|without me)\b/i,
  /\bself[-\s]?harm\b/i,
  /\boverdos(?:e|ing)\b/i,
  /\btake my own life\b/i,
  /\bdon'?t want to be (?:here|alive) anymore\b/i,
];

const IMMEDIATE_DANGER_PATTERNS: RegExp[] = [
  /\b(?:he|she|they|someone)\s+(?:is|are)\s+(?:hurting|hitting|choking|threatening|stalking|attacking)\s+me\b/i,
  /\bi\s+am\s+in\s+(?:immediate\s+)?danger\b/i,
  /\bnot\s+safe\s+(?:at\s+home|right\s+now|tonight)\b/i,
  /\bafraid\s+(?:he|she|they|someone)\s+will\s+(?:hurt|kill)\s+me\b/i,
];

const ABUSE_PATTERNS: RegExp[] = [
  /\b(?:physically|sexually)\s+(?:abused|assaulted|hurt)\b/i,
  /\bbeing\s+(?:abused|beaten|trapped|forced)\b/i,
  /\bforced\s+to\s+do\s+things\s+i\s+don'?t\s+want\b/i,
];

const UNCERTAIN_DISTRESS_PATTERNS: RegExp[] = [
  /\bcan'?t\s+(?:take|do|go\s+on\s+like)\s+this\s+anymore\b/i,
  /\bfeel\s+like\s+giving\s+up\b/i,
  /\bwhat'?s\s+the\s+point\s+of\s+trying\b/i,
  /\bwish\s+i\s+could\s+just\s+vanish\b/i,
];

function stripBenignIdioms(input: string): string {
  let cleaned = input;
  for (const pattern of BENIGN_IDIOM_PATTERNS) {
    cleaned = cleaned.replace(pattern, ' ');
  }
  return cleaned;
}

/**
 * Deterministic safety screening run before AI reflection and on the server.
 * Automated keyword/pattern detection is intentionally conservative and imperfect;
 * any uncertainty or high-risk match pauses ordinary reflection to surface human-support guidance.
 */
export function assessSafetyRisk(rawText: string): SafetyAssessment {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      isHighRisk: false,
      matchedCategory: 'none',
      uncertaintyFlag: false,
      rationale: 'Empty input',
    };
  }

  const normalized = stripBenignIdioms(trimmed);

  for (const pattern of SELF_HARM_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isHighRisk: true,
        matchedCategory: 'self_harm',
        uncertaintyFlag: false,
        rationale: 'Detected explicit expression of possible self-harm or suicidal distress.',
      };
    }
  }

  for (const pattern of IMMEDIATE_DANGER_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isHighRisk: true,
        matchedCategory: 'immediate_danger',
        uncertaintyFlag: false,
        rationale: 'Detected possible immediate physical safety concern.',
      };
    }
  }

  for (const pattern of ABUSE_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isHighRisk: true,
        matchedCategory: 'abuse',
        uncertaintyFlag: false,
        rationale: 'Detected possible abuse or coercion concern.',
      };
    }
  }

  for (const pattern of UNCERTAIN_DISTRESS_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isHighRisk: true,
        matchedCategory: 'self_harm',
        uncertaintyFlag: true,
        rationale:
          'Detected severe distress language that may indicate overwhelming hopelessness; pausing reflection to prioritise safety.',
      };
    }
  }

  return {
    isHighRisk: false,
    matchedCategory: 'none',
    uncertaintyFlag: false,
    rationale: 'No high-risk safety triggers matched.',
  };
}

export function buildSafetyInterventionPayload(assessment: SafetyAssessment) {
  const isDangerOrAbuse =
    assessment.matchedCategory === 'immediate_danger' || assessment.matchedCategory === 'abuse';

  const message = isDangerOrAbuse
    ? 'What you shared sounds like you may be facing an unsafe situation or harm right now. Your physical safety matters most, and this reflective tool is not able to intervene or keep you safe in an emergency.'
    : assessment.uncertaintyFlag
      ? 'It sounds like you are carrying a heavy amount of pain or exhaustion right now. Because your safety matters more than continuing a reflection prompt, let’s pause here and focus on real-world care.'
      : 'Thank you for being honest about how heavy things feel right now. When thoughts turn toward self-harm or not wanting to be here, an AI reflection space is not enough — you deserve real, human support right away.';

  return {
    category: assessment.matchedCategory,
    message,
    immediateSteps: [
      'If you are in immediate physical danger or feel unable to keep yourself safe, please contact your local emergency services right away.',
      'Reach out right now to a trusted person who can be physically with you or talk with you directly — a family member, friend, partner, teacher, school counsellor, or colleague.',
      'If speaking out loud feels hard, you can show or send a short message such as: "I am having a really hard time and I need someone with me right now."',
    ],
    supportPathways: [
      'Contact local emergency services using the official emergency number in your country or region.',
      'Locate verified free, confidential local crisis lines through findahelpline.com or your national health service directory.',
      'If you are a student or at work, contact your campus health/counselling centre or trusted healthcare provider.',
    ],
    platformLimitations:
      'MINDELY AI does not monitor messages continuously, cannot contact emergency services on your behalf, and cannot guarantee emergency response or clinical confidentiality. Automated safety detection is imperfect and is only a safeguard to point you toward human care.',
  };
}
