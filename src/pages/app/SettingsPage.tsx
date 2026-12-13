import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, LogOut, Shield, Trash2, UserCheck } from 'lucide-react';
import { preferencesUpdateSchema } from '../../../shared/validation';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';
import {
  deleteAllCheckInsForUser,
  deleteAllReflectionsForUser,
  exportUserDataBundle,
} from '../../services/storageService';

type DestructiveAction = 'journal' | 'checkIns' | 'account' | null;

export const SettingsPage: React.FC = () => {
  const { user, preferences, updatePreferences, logout, deleteCurrentAccount } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(preferences?.displayName || user?.displayName || '');
  const [regionHint, setRegionHint] = useState(preferences?.regionHint || '');
  const [aiConsentDefault, setAiConsentDefault] = useState(
    preferences?.aiConsentDefault ?? false,
  );
  const [saveCheckInsByDefault, setSaveCheckInsByDefault] = useState(
    preferences?.saveCheckInsByDefault ?? true,
  );
  const [preferredTone, setPreferredTone] = useState<'gentle' | 'concise' | 'structured'>(
    preferences?.preferredTone ?? 'gentle',
  );

  const [savingPrefs, setSavingPrefs] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [destructiveAction, setDestructiveAction] = useState<DestructiveAction>(null);
  const [processingDestructive, setProcessingDestructive] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!preferences) return;
    setDisplayName(preferences.displayName);
    setRegionHint(preferences.regionHint);
    setAiConsentDefault(preferences.aiConsentDefault);
    setSaveCheckInsByDefault(preferences.saveCheckInsByDefault);
    setPreferredTone(preferences.preferredTone);
  }, [preferences]);

  const handleSavePreferences = async (event: React.FormEvent) => {
    event.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    const parsed = preferencesUpdateSchema.safeParse({
      displayName,
      regionHint,
      aiConsentDefault,
      saveCheckInsByDefault,
      preferredTone,
    });

    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message || 'Please review your settings.');
      return;
    }

    setSavingPrefs(true);
    try {
      await updatePreferences(parsed.data);
      setSuccessMessage('Your profile and privacy preferences have been saved.');
    } catch {
      setErrorMessage('Could not save preferences right now. Please try again.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleExportData = async () => {
    if (!user) return;
    setExporting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const bundle = await exportUserDataBundle(user.uid, user.isDemo);
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mindely-ai-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setSuccessMessage('Your personal data export has been downloaded.');
    } catch {
      setErrorMessage('Could not prepare your data export right now.');
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDestructive = async () => {
    if (!user || !destructiveAction) return;
    setProcessingDestructive(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (destructiveAction === 'journal') {
        await deleteAllReflectionsForUser(user.uid, user.isDemo);
        setSuccessMessage('All saved journal reflections have been deleted.');
      } else if (destructiveAction === 'checkIns') {
        await deleteAllCheckInsForUser(user.uid, user.isDemo);
        setSuccessMessage('All saved emotional check-ins have been deleted.');
      } else if (destructiveAction === 'account') {
        await deleteCurrentAccount();
        navigate('/', { replace: true });
        return;
      }
      setDestructiveAction(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not complete that deletion right now.',
      );
      setDestructiveAction(null);
    } finally {
      setProcessingDestructive(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const confirmCopy = (() => {
    if (destructiveAction === 'journal') {
      return {
        title: 'Delete all journal reflections?',
        description:
          'This permanently deletes every saved reflection in My Journal. This action cannot be undone.',
        confirmLabel: 'Delete all reflections',
      };
    }
    if (destructiveAction === 'checkIns') {
      return {
        title: 'Delete all emotional check-ins?',
        description:
          'This permanently removes your emotional check-in history and clears your Insights charts.',
        confirmLabel: 'Delete all check-ins',
      };
    }
    return {
      title: user?.isDemo ? 'Reset & exit Demo Mode?' : 'Delete your MINDELY AI account?',
      description: user?.isDemo
        ? 'This clears all local demo entries from this browser and returns you to the homepage.'
        : 'This permanently deletes your check-ins, reflections, saved activities, preferences, and Firebase account. This cannot be undone.',
      confirmLabel: user?.isDemo ? 'Clear & Exit Demo' : 'Delete my account',
    };
  })();

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fade-up">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
          Settings &amp; Privacy Controls
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
          Manage your profile, AI consent, and data
        </h1>
        <p className="text-sm sm:text-base text-ink-muted">
          Every preference and deletion control here performs its exact stated action.
        </p>
      </header>

      {errorMessage && <StatusBanner kind="error" message={errorMessage} />}
      {successMessage && <StatusBanner kind="success" message={successMessage} />}

      {/* Account Summary */}
      <Card tone="pale-rose" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-deep-pink text-white">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-charcoal">{user?.displayName}</p>
            <p className="text-xs text-ink-muted">
              {user?.isDemo
                ? 'Active Session: Local Demo Mode (browser storage only)'
                : `Signed in via Firebase Auth · ${user?.email}`}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{user?.isDemo ? 'Exit Demo Mode' : 'Log out'}</span>
        </Button>
      </Card>

      {/* Profile & Privacy Preferences Form */}
      <Card>
        <form onSubmit={handleSavePreferences} className="space-y-6">
          <div className="flex items-center gap-2 text-charcoal border-b border-charcoal/10 pb-3">
            <Shield className="h-5 w-5 text-deep-pink" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">
              Profile &amp; AI Reflection Preferences
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-display-name"
                className="block text-sm font-medium text-charcoal mb-1.5"
              >
                Preferred name
              </label>
              <input
                id="settings-display-name"
                type="text"
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-charcoal/15 bg-ivory/40 px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-pink focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settings-tone"
                className="block text-sm font-medium text-charcoal mb-1.5"
              >
                Preferred AI reflection tone
              </label>
              <select
                id="settings-tone"
                value={preferredTone}
                onChange={(e) =>
                  setPreferredTone(e.target.value as 'gentle' | 'concise' | 'structured')
                }
                className="w-full rounded-xl border border-charcoal/15 bg-ivory/40 px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-pink focus:bg-white focus:outline-none"
              >
                <option value="gentle">Gentle &amp; warm</option>
                <option value="concise">Concise &amp; direct</option>
                <option value="structured">Clear &amp; structured</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-region"
              className="block text-sm font-medium text-charcoal mb-1.5"
            >
              Support pathway preference (optional)
            </label>
            <select
              id="settings-region"
              value={regionHint}
              onChange={(e) => setRegionHint(e.target.value)}
              className="w-full rounded-xl border border-charcoal/15 bg-ivory/40 px-3.5 py-2.5 text-sm text-charcoal focus:border-deep-pink focus:bg-white focus:outline-none"
            >
              <option value="">General / International</option>
              <option value="school-campus">Student / Campus context</option>
              <option value="workplace">Workplace / Employee context</option>
            </select>
          </div>

          <div className="space-y-3 border-t border-charcoal/10 pt-4">
            <label className="flex items-start gap-3 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={aiConsentDefault}
                onChange={(e) => setAiConsentDefault(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-charcoal/30 text-deep-pink focus:ring-deep-pink"
              />
              <span>
                <strong className="block text-charcoal">
                  Pre-select AI consent checkbox in Reflection Space
                </strong>
                <span className="text-xs text-ink-muted">
                  Even when checked, nothing is ever sent to Gemini until you click “Invite AI
                  Reflection”.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={saveCheckInsByDefault}
                onChange={(e) => setSaveCheckInsByDefault(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-charcoal/30 text-deep-pink focus:ring-deep-pink"
              />
              <span>
                <strong className="block text-charcoal">
                  Keep emotional check-ins in my personal Insights history
                </strong>
                <span className="text-xs text-ink-muted">
                  Used only to display your own charts on the Emotional Insights page.
                </span>
              </span>
            </label>
          </div>

          <Button type="submit" isLoading={savingPrefs} loadingText="Saving...">
            Save preferences
          </Button>
        </form>
      </Card>

      {/* Data Export & Deletion Controls */}
      <Card className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-editorial text-xl font-medium text-charcoal">
            Your Data Controls
          </h2>
          <p className="text-xs text-ink-muted">
            Download a copy of your data or permanently remove specific records.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-pale-rose p-4 border border-deep-pink/15">
          <div>
            <p className="text-sm font-semibold text-charcoal">Export my personal data (JSON)</p>
            <p className="text-xs text-ink-muted">
              Includes your check-ins, journal reflections, saved activities, and preferences.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            isLoading={exporting}
            onClick={() => void handleExportData()}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export JSON</span>
          </Button>
        </div>

        <div className="space-y-3 border-t border-charcoal/10 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-charcoal">Delete all journal reflections</p>
              <p className="text-xs text-ink-muted">Removes every saved entry from My Journal.</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-700 border-red-200 hover:bg-red-50"
              onClick={() => setDestructiveAction('journal')}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete journal</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-charcoal">Delete all emotional check-ins</p>
              <p className="text-xs text-ink-muted">
                Clears your check-in history and Insights charts.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-700 border-red-200 hover:bg-red-50"
              onClick={() => setDestructiveAction('checkIns')}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Delete check-ins</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-3">
            <div>
              <p className="text-sm font-semibold text-red-800">
                {user?.isDemo ? 'Clear & exit Demo Mode' : 'Delete my account'}
              </p>
              <p className="text-xs text-ink-muted">
                {user?.isDemo
                  ? 'Wipes local demo records stored in this browser.'
                  : 'Permanently removes your account and all Firestore records.'}
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDestructiveAction('account')}
            >
              {user?.isDemo ? 'Clear Demo Data' : 'Delete Account'}
            </Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={Boolean(destructiveAction)}
        title={confirmCopy.title}
        description={confirmCopy.description}
        confirmLabel={confirmCopy.confirmLabel}
        isProcessing={processingDestructive}
        onConfirm={() => void handleConfirmDestructive()}
        onCancel={() => setDestructiveAction(null)}
      />
    </div>
  );
};
