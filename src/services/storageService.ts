import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type {
  CheckInRecord,
  ReflectionRecord,
  SavedActivityRecord,
  UserPreferences,
} from '../../shared/types';
import {
  createSampleDemoActivities,
  createSampleDemoCheckIns,
  createSampleDemoReflections,
} from './demoData';

const DEMO_STORAGE_PREFIX = 'mindely_demo_v1_';
export const DEMO_USER_ID = 'demo-local-user';

interface DemoStoreState {
  checkIns: CheckInRecord[];
  reflections: ReflectionRecord[];
  savedActivities: SavedActivityRecord[];
  preferences: UserPreferences;
}

function defaultPreferences(userId: string, displayName = 'Friend'): UserPreferences {
  return {
    userId,
    displayName,
    aiConsentDefault: false,
    saveCheckInsByDefault: true,
    regionHint: '',
    preferredTone: 'gentle',
    updatedAt: new Date().toISOString(),
  };
}

function readDemoStore(withSampleSeed = false): DemoStoreState {
  const key = `${DEMO_STORAGE_PREFIX}store`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as DemoStoreState;
    }
  } catch {
    // Fallback cleanly if storage is unavailable or malformed
  }

  const initial: DemoStoreState = {
    checkIns: withSampleSeed ? createSampleDemoCheckIns(DEMO_USER_ID) : [],
    reflections: withSampleSeed ? createSampleDemoReflections(DEMO_USER_ID) : [],
    savedActivities: withSampleSeed ? createSampleDemoActivities(DEMO_USER_ID) : [],
    preferences: defaultPreferences(DEMO_USER_ID, 'Explorer (Demo)'),
  };
  writeDemoStore(initial);
  return initial;
}

function writeDemoStore(state: DemoStoreState): void {
  const key = `${DEMO_STORAGE_PREFIX}store`;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createClientId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function loadUserPreferences(
  userId: string,
  isDemo: boolean,
  fallbackName = 'Friend',
): Promise<UserPreferences> {
  if (isDemo) {
    return readDemoStore(false).preferences;
  }
  if (!db) {
    throw new Error('Firestore is not configured.');
  }

  const ref = doc(db, 'userPreferences', userId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return snap.data() as UserPreferences;
  }

  const created = defaultPreferences(userId, fallbackName);
  await setDoc(ref, created);
  return created;
}

export async function saveUserPreferences(
  userId: string,
  isDemo: boolean,
  updates: Partial<UserPreferences>,
): Promise<UserPreferences> {
  if (isDemo) {
    const store = readDemoStore(false);
    const updated: UserPreferences = {
      ...store.preferences,
      ...updates,
      userId: DEMO_USER_ID,
      updatedAt: new Date().toISOString(),
    };
    writeDemoStore({ ...store, preferences: updated });
    return updated;
  }

  if (!db) {
    throw new Error('Firestore is not configured.');
  }

  const existing = await loadUserPreferences(userId, false);
  const merged: UserPreferences = {
    ...existing,
    ...updates,
    userId,
    updatedAt: new Date().toISOString(),
  };

  await setDoc(doc(db, 'userPreferences', userId), merged);
  await setDoc(
    doc(db, 'users', userId),
    {
      displayName: merged.displayName,
      updatedAt: merged.updatedAt,
      createdAt: merged.updatedAt,
    },
    { merge: true },
  );

  return merged;
}

export async function listCheckIns(userId: string, isDemo: boolean): Promise<CheckInRecord[]> {
  if (isDemo) {
    return [...readDemoStore(false).checkIns].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }
  if (!db) {
    throw new Error('Firestore is not configured.');
  }

  const q = query(
    collection(db, 'checkIns'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => item.data() as CheckInRecord);
}

export async function createCheckIn(
  userId: string,
  isDemo: boolean,
  payload: Omit<CheckInRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
): Promise<CheckInRecord> {
  const now = new Date().toISOString();
  const record: CheckInRecord = {
    ...payload,
    id: createClientId('ci'),
    userId,
    createdAt: now,
    updatedAt: now,
  };

  if (isDemo) {
    const store = readDemoStore(false);
    writeDemoStore({ ...store, checkIns: [record, ...store.checkIns] });
    return record;
  }

  if (!db) {
    throw new Error('Firestore is not configured.');
  }

  await setDoc(doc(db, 'checkIns', record.id), record);
  return record;
}

export async function deleteCheckIn(
  userId: string,
  isDemo: boolean,
  checkInId: string,
): Promise<void> {
  if (isDemo) {
    const store = readDemoStore(false);
    writeDemoStore({
      ...store,
      checkIns: store.checkIns.filter((item) => item.id !== checkInId),
    });
    return;
  }

  if (!db) throw new Error('Firestore is not configured.');
  const ref = doc(db, 'checkIns', checkInId);
  const snap = await getDoc(ref);
  if (snap.exists() && snap.data().userId === userId) {
    await deleteDoc(ref);
  }
}

export async function listReflections(userId: string, isDemo: boolean): Promise<ReflectionRecord[]> {
  if (isDemo) {
    return [...readDemoStore(false).reflections].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }
  if (!db) throw new Error('Firestore is not configured.');

  const q = query(
    collection(db, 'reflections'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => item.data() as ReflectionRecord);
}

export async function createReflection(
  userId: string,
  isDemo: boolean,
  payload: Omit<ReflectionRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
): Promise<ReflectionRecord> {
  const now = new Date().toISOString();
  const record: ReflectionRecord = {
    ...payload,
    id: createClientId('ref'),
    userId,
    createdAt: now,
    updatedAt: now,
  };

  if (isDemo) {
    const store = readDemoStore(false);
    writeDemoStore({ ...store, reflections: [record, ...store.reflections] });
    return record;
  }

  if (!db) throw new Error('Firestore is not configured.');
  await setDoc(doc(db, 'reflections', record.id), record);
  return record;
}

export async function updateReflection(
  userId: string,
  isDemo: boolean,
  reflectionId: string,
  updates: Pick<ReflectionRecord, 'title' | 'userEntry' | 'selectedNextStep'>,
): Promise<ReflectionRecord | null> {
  const now = new Date().toISOString();
  if (isDemo) {
    const store = readDemoStore(false);
    let updatedItem: ReflectionRecord | null = null;
    const next = store.reflections.map((item) => {
      if (item.id !== reflectionId) return item;
      updatedItem = { ...item, ...updates, updatedAt: now };
      return updatedItem;
    });
    writeDemoStore({ ...store, reflections: next });
    return updatedItem;
  }

  if (!db) throw new Error('Firestore is not configured.');
  const ref = doc(db, 'reflections', reflectionId);
  const snap = await getDoc(ref);
  if (!snap.exists() || snap.data().userId !== userId) {
    throw new Error('Reflection record not found or access denied.');
  }

  await updateDoc(ref, { ...updates, updatedAt: now });
  return { ...(snap.data() as ReflectionRecord), ...updates, updatedAt: now };
}

export async function deleteReflection(
  userId: string,
  isDemo: boolean,
  reflectionId: string,
): Promise<void> {
  if (isDemo) {
    const store = readDemoStore(false);
    writeDemoStore({
      ...store,
      reflections: store.reflections.filter((item) => item.id !== reflectionId),
    });
    return;
  }

  if (!db) throw new Error('Firestore is not configured.');
  const ref = doc(db, 'reflections', reflectionId);
  const snap = await getDoc(ref);
  if (snap.exists() && snap.data().userId === userId) {
    await deleteDoc(ref);
  }
}

export async function listSavedActivities(
  userId: string,
  isDemo: boolean,
): Promise<SavedActivityRecord[]> {
  if (isDemo) {
    return [...readDemoStore(false).savedActivities].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    );
  }
  if (!db) throw new Error('Firestore is not configured.');

  const q = query(
    collection(db, 'savedActivities'),
    where('userId', '==', userId),
    orderBy('completedAt', 'desc'),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => item.data() as SavedActivityRecord);
}

export async function saveCompletedActivity(
  userId: string,
  isDemo: boolean,
  payload: Omit<SavedActivityRecord, 'id' | 'userId' | 'completedAt'>,
): Promise<SavedActivityRecord> {
  const record: SavedActivityRecord = {
    ...payload,
    id: createClientId('act'),
    userId,
    completedAt: new Date().toISOString(),
  };

  if (isDemo) {
    const store = readDemoStore(false);
    writeDemoStore({ ...store, savedActivities: [record, ...store.savedActivities] });
    return record;
  }

  if (!db) throw new Error('Firestore is not configured.');
  await setDoc(doc(db, 'savedActivities', record.id), record);
  return record;
}

export function loadSampleDataIntoDemoStore(): DemoStoreState {
  const current = readDemoStore(false);
  const next: DemoStoreState = {
    ...current,
    checkIns: createSampleDemoCheckIns(DEMO_USER_ID),
    reflections: createSampleDemoReflections(DEMO_USER_ID),
    savedActivities: createSampleDemoActivities(DEMO_USER_ID),
  };
  writeDemoStore(next);
  return next;
}

export function clearDemoStore(): void {
  try {
    localStorage.removeItem(`${DEMO_STORAGE_PREFIX}store`);
  } catch {
    // Ignore storage error
  }
}

async function deleteCollectionForUser(collectionName: string, userId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const q = query(collection(db, collectionName), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return;

  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();
}

export async function deleteAllReflectionsForUser(userId: string, isDemo: boolean): Promise<void> {
  if (isDemo) {
    const store = readDemoStore(false);
    writeDemoStore({ ...store, reflections: [] });
    return;
  }
  await deleteCollectionForUser('reflections', userId);
}

export async function deleteAllCheckInsForUser(userId: string, isDemo: boolean): Promise<void> {
  if (isDemo) {
    const store = readDemoStore(false);
    writeDemoStore({ ...store, checkIns: [] });
    return;
  }
  await deleteCollectionForUser('checkIns', userId);
}

export async function deleteAllAccountDataForUser(userId: string, isDemo: boolean): Promise<void> {
  if (isDemo) {
    clearDemoStore();
    return;
  }
  if (!db) throw new Error('Firestore is not configured.');

  await Promise.all([
    deleteCollectionForUser('checkIns', userId),
    deleteCollectionForUser('reflections', userId),
    deleteCollectionForUser('savedActivities', userId),
    deleteDoc(doc(db, 'userPreferences', userId)),
    deleteDoc(doc(db, 'users', userId)),
  ]);
}

export async function exportUserDataBundle(userId: string, isDemo: boolean) {
  const [preferences, checkIns, reflections, savedActivities] = await Promise.all([
    loadUserPreferences(userId, isDemo),
    listCheckIns(userId, isDemo),
    listReflections(userId, isDemo),
    listSavedActivities(userId, isDemo),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    platform: 'MINDELY AI',
    mode: isDemo ? 'local-demo' : 'firebase-account',
    preferences,
    checkIns,
    reflections,
    savedActivities,
  };
}
