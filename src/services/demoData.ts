import type {
  CheckInRecord,
  ReflectionRecord,
  SavedActivityRecord,
} from '../../shared/types';

function daysAgoIso(daysAgo: number, hour = 19): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, 20, 0, 0);
  return date.toISOString();
}

export function createSampleDemoCheckIns(userId: string): CheckInRecord[] {
  return [
    {
      id: 'sample-checkin-1',
      userId,
      emotions: ['overwhelmed', 'exhausted'],
      intensity: 4,
      energyLevel: 2,
      contextTags: ['Studies or exams', 'Future decisions'],
      note: 'Sample entry: Balancing two assignments and feeling behind on sleep.',
      createdAt: daysAgoIso(6, 21),
      updatedAt: daysAgoIso(6, 21),
      isSample: true,
    },
    {
      id: 'sample-checkin-2',
      userId,
      emotions: ['anxious', 'uncertain'],
      intensity: 3,
      energyLevel: 3,
      contextTags: ['Social expectations'],
      note: 'Sample entry: Comparing my timeline with everyone else online.',
      createdAt: daysAgoIso(4, 18),
      updatedAt: daysAgoIso(4, 18),
      isSample: true,
    },
    {
      id: 'sample-checkin-3',
      userId,
      emotions: ['calm', 'grateful'],
      intensity: 2,
      energyLevel: 4,
      contextTags: ['Friendships', 'Health or rest'],
      note: 'Sample entry: Went for a walk with a close friend and felt steadier.',
      createdAt: daysAgoIso(2, 17),
      updatedAt: daysAgoIso(2, 17),
      isSample: true,
    },
    {
      id: 'sample-checkin-4',
      userId,
      emotions: ['hopeful', 'uncertain'],
      intensity: 3,
      energyLevel: 3,
      contextTags: ['Work pressure'],
      note: 'Sample entry: Still figuring out next steps, but breathing easier today.',
      createdAt: daysAgoIso(1, 20),
      updatedAt: daysAgoIso(1, 20),
      isSample: true,
    },
  ];
}

export function createSampleDemoReflections(userId: string): ReflectionRecord[] {
  return [
    {
      id: 'sample-reflection-1',
      userId,
      checkInId: 'sample-checkin-1',
      emotions: ['overwhelmed', 'exhausted'],
      title: 'Sample Reflection: Carrying too many tabs open',
      userEntry:
        'Sample entry: It feels like every deadline is due at once and I keep criticising myself for needing rest.',
      aiConsentGiven: true,
      aiResponse: {
        acknowledgement:
          'It makes complete sense that carrying multiple deadlines while running low on rest feels heavy.',
        reflection:
          'You noticed both the workload pressure and the inner criticism that makes resting feel undeserved.',
        possibleThemes: [
          'Possibly tying self-worth to constant productivity',
          'Needing permission to pause before fatigue compounds',
        ],
        gentleQuestion:
          'If you treated rest tonight as practical preparation rather than falling behind, what might soften?',
        practicalNextSteps: [
          'Write down only one small 15-minute task for tomorrow morning and set the rest aside tonight.',
          'Drink a glass of water and step away from screens 20 minutes before sleep.',
        ],
        authorityReminder:
          'These are gentle observations only — you know your energy and limits best.',
      },
      safetyTriggered: false,
      selectedNextStep:
        'Write down only one small 15-minute task for tomorrow morning and set the rest aside tonight.',
      perspectiveCount: 1,
      createdAt: daysAgoIso(6, 21),
      updatedAt: daysAgoIso(6, 21),
      isSample: true,
    },
  ];
}

export function createSampleDemoActivities(userId: string): SavedActivityRecord[] {
  return [
    {
      id: 'sample-activity-1',
      userId,
      activityId: 'box-breathing-slow',
      title: 'Soft 4-4-6 Breathing Cadence',
      category: 'breathing',
      completedAt: daysAgoIso(2, 18),
      note: 'Sample completion: Helped settle my shoulders before bed.',
      isSample: true,
    },
  ];
}
