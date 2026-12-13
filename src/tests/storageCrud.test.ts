import { describe, expect, it } from 'vitest';
import {
  createCheckIn,
  createReflection,
  deleteReflection,
  listCheckIns,
  listReflections,
  updateReflection,
} from '../services/storageService';

describe('demo storage CRUD operations (check-ins & journal reflections)', () => {
  const demoUid = 'demo-local-user';

  it('creates and lists check-ins in chronological order', async () => {
    await createCheckIn(demoUid, true, {
      emotions: ['overwhelmed', 'exhausted'],
      intensity: 4,
      energyLevel: 2,
      contextTags: ['Work pressure'],
      note: 'Long afternoon.',
    });

    const items = await listCheckIns(demoUid, true);
    expect(items).toHaveLength(1);
    expect(items[0]?.emotions).toEqual(['overwhelmed', 'exhausted']);
    expect(items[0]?.intensity).toBe(4);
  });

  it('supports create, read, update, and delete on private journal reflections', async () => {
    const created = await createReflection(demoUid, true, {
      emotions: ['uncertain'],
      title: 'Crossroads reflection',
      userEntry: 'Thinking carefully about next semester.',
      aiConsentGiven: false,
      safetyTriggered: false,
      perspectiveCount: 0,
    });

    const initialList = await listReflections(demoUid, true);
    expect(initialList).toHaveLength(1);
    expect(initialList[0]?.title).toBe('Crossroads reflection');

    const updated = await updateReflection(demoUid, true, created.id, {
      title: 'Updated title',
      userEntry: 'Decided to take one course at a time.',
      selectedNextStep: 'Email advisor tomorrow morning.',
    });
    expect(updated?.title).toBe('Updated title');
    expect(updated?.selectedNextStep).toBe('Email advisor tomorrow morning.');

    await deleteReflection(demoUid, true, created.id);
    const afterDelete = await listReflections(demoUid, true);
    expect(afterDelete).toHaveLength(0);
  });
});
