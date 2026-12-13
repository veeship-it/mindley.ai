import { describe, expect, it } from 'vitest';
import type { CheckInRecord } from '../../shared/types';
import { computeInsightsFromCheckIns } from '../services/insightsAnalytics';

describe('computeInsightsFromCheckIns', () => {
  const fixedNow = new Date('2026-12-12T12:00:00.000Z');

  it('returns empty insights when no check-ins exist', () => {
    const result = computeInsightsFromCheckIns([], '30d', fixedNow);
    expect(result.filteredCheckIns).toHaveLength(0);
    expect(result.averageIntensity).toBeNull();
    expect(result.patternSummary).toMatch(/Not enough check-ins/i);
  });

  it('filters weekly vs monthly windows and aggregates real counts accurately', () => {
    const checkIns: CheckInRecord[] = [
      {
        id: '1',
        userId: 'u1',
        emotions: ['calm'],
        intensity: 2,
        energyLevel: 4,
        contextTags: ['Health or rest'],
        createdAt: '2026-12-10T10:00:00.000Z',
        updatedAt: '2026-12-10T10:00:00.000Z',
      },
      {
        id: '2',
        userId: 'u1',
        emotions: ['calm', 'hopeful'],
        intensity: 3,
        energyLevel: 4,
        contextTags: ['Health or rest'],
        createdAt: '2026-12-11T10:00:00.000Z',
        updatedAt: '2026-12-11T10:00:00.000Z',
      },
      {
        id: '3',
        userId: 'u1',
        emotions: ['anxious'],
        intensity: 5,
        energyLevel: 2,
        contextTags: ['Studies or exams'],
        createdAt: '2026-11-25T10:00:00.000Z',
        updatedAt: '2026-11-25T10:00:00.000Z',
      },
    ];

    const weekly = computeInsightsFromCheckIns(checkIns, '7d', fixedNow);
    expect(weekly.filteredCheckIns).toHaveLength(2);
    expect(weekly.emotionFrequencies[0]?.emotionId).toBe('calm');
    expect(weekly.emotionFrequencies[0]?.count).toBe(2);
    expect(weekly.averageIntensity).toBe(2.5);
    expect(weekly.averageEnergy).toBe(4);
    expect(weekly.patternSummary).toMatch(/never clinical conclusions/i);

    const monthly = computeInsightsFromCheckIns(checkIns, '30d', fixedNow);
    expect(monthly.filteredCheckIns).toHaveLength(3);
  });
});
