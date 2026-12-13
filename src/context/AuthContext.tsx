import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import type { UserPreferences } from '../../shared/types';
import {
  clearDemoStore,
  deleteAllAccountDataForUser,
  DEMO_USER_ID,
  loadUserPreferences,
  saveUserPreferences,
} from '../services/storageService';

const DEMO_SESSION_KEY = 'mindely_demo_session_active';

export interface AuthUserSummary {
  uid: string;
  email: string | null;
  displayName: string;
  isDemo: boolean;
}

interface AuthContextValue {
  user: AuthUserSummary | null;
  preferences: UserPreferences | null;
  loading: boolean;
  firebaseReady: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  enterDemoMode: () => Promise<void>;
  exitDemoMode: () => void;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<UserPreferences>;
  deleteCurrentAccount: () => Promise<void>;
  getAuthToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'We could not match that email and password. Please double-check and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in or resetting your password.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters, ideally 8+ with letters and numbers).';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts in a short time. Please pause for a moment and try again.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign back in right before deleting your account.';
    case 'auth/network-request-failed':
      return 'Network connection seems interrupted. Please check your connection and try again.';
    default:
      return error instanceof Error
        ? error.message
        : 'Something went wrong during authentication. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isDemoSession, setIsDemoSession] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DEMO_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadPreferencesSafely = useCallback(
    async (uid: string, isDemo: boolean, fallbackName: string) => {
      try {
        const prefs = await loadUserPreferences(uid, isDemo, fallbackName);
        setPreferences(prefs);
      } catch {
        setPreferences({
          userId: uid,
          displayName: fallbackName,
          aiConsentDefault: false,
          saveCheckInsByDefault: true,
          regionHint: '',
          preferredTone: 'gentle',
          updatedAt: new Date().toISOString(),
        });
      }
    },
    [],
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      if (isDemoSession) {
        void loadPreferencesSafely(DEMO_USER_ID, true, 'Explorer (Demo)').finally(() =>
          setLoading(false),
        );
      } else {
        setLoading(false);
      }
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setFirebaseUser(nextUser);
      if (nextUser) {
        setIsDemoSession(false);
        try {
          localStorage.removeItem(DEMO_SESSION_KEY);
        } catch {
          // Ignore storage error
        }
        await loadPreferencesSafely(
          nextUser.uid,
          false,
          nextUser.displayName || nextUser.email?.split('@')[0] || 'Friend',
        );
      } else if (isDemoSession) {
        await loadPreferencesSafely(DEMO_USER_ID, true, 'Explorer (Demo)');
      } else {
        setPreferences(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isDemoSession, loadPreferencesSafely]);

  const user: AuthUserSummary | null = firebaseUser
    ? {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName:
          preferences?.displayName ||
          firebaseUser.displayName ||
          firebaseUser.email?.split('@')[0] ||
          'Friend',
        isDemo: false,
      }
    : isDemoSession
      ? {
          uid: DEMO_USER_ID,
          email: null,
          displayName: preferences?.displayName || 'Explorer (Demo)',
          isDemo: true,
        }
      : null;

  const signUp = async (email: string, password: string, displayName: string) => {
    if (!auth || !isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured in this environment.');
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() });
      }
      await saveUserPreferences(cred.user.uid, false, {
        displayName: displayName.trim() || 'Friend',
      });
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  };

  const login = async (email: string, password: string) => {
    if (!auth || !isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured in this environment.');
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  };

  const resetPassword = async (email: string) => {
    if (!auth || !isFirebaseConfigured) {
      throw new Error('Firebase Authentication is not configured in this environment.');
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  };

  const enterDemoMode = async () => {
    if (auth && firebaseUser) {
      await signOut(auth);
    }
    try {
      localStorage.setItem(DEMO_SESSION_KEY, 'true');
    } catch {
      // Ignore storage error
    }
    setIsDemoSession(true);
    await loadPreferencesSafely(DEMO_USER_ID, true, 'Explorer (Demo)');
  };

  const exitDemoMode = () => {
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // Ignore storage error
    }
    setIsDemoSession(false);
    setPreferences(null);
  };

  const logout = async () => {
    if (isDemoSession) {
      exitDemoMode();
      return;
    }
    if (auth) {
      await signOut(auth);
    }
    setPreferences(null);
  };

  const updatePreferences = async (updates: Partial<UserPreferences>) => {
    if (!user) throw new Error('No active user session.');
    const updated = await saveUserPreferences(user.uid, user.isDemo, updates);
    setPreferences(updated);
    return updated;
  };

  const deleteCurrentAccount = async () => {
    if (!user) throw new Error('No active user session.');
    if (user.isDemo) {
      clearDemoStore();
      exitDemoMode();
      return;
    }
    if (!auth?.currentUser) {
      throw new Error('No signed-in Firebase account found.');
    }
    const uid = auth.currentUser.uid;
    try {
      await deleteAllAccountDataForUser(uid, false);
      await deleteUser(auth.currentUser);
      setPreferences(null);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  };

  const getAuthToken = async (): Promise<string | null> => {
    if (firebaseUser) {
      return firebaseUser.getIdToken();
    }
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        loading,
        firebaseReady: isFirebaseConfigured,
        signUp,
        login,
        logout,
        resetPassword,
        enterDemoMode,
        exitDemoMode,
        updatePreferences,
        deleteCurrentAccount,
        getAuthToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
