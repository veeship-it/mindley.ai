import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Leaf, Pause, Play, RotateCcw } from 'lucide-react';
import type {
  ActivityCategory,
  SavedActivityRecord,
  WellnessActivity,
} from '../../../shared/types';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';
import { WELLNESS_ACTIVITIES } from '../../services/activitiesCatalog';
import { listSavedActivities, saveCompletedActivity } from '../../services/storageService';

const CATEGORY_FILTERS: { id: 'all' | ActivityCategory; label: string }[] = [
  { id: 'all', label: 'All practices' },
  { id: 'breathing', label: 'Breathing' },
  { id: 'grounding', label: 'Grounding' },
  { id: 'self-compassion', label: 'Self-Compassion' },
  { id: 'academic-work', label: 'Academic & Work' },
  { id: 'journaling', label: 'Journaling' },
  { id: 'rest', label: 'Rest & Reset' },
  { id: 'reflection', label: 'Reflection' },
];

const BREATH_PHASES = [
  { label: 'Breathe in gently', seconds: 4 },
  { label: 'Soft pause', seconds: 4 },
  { label: 'Slow exhale', seconds: 6 },
] as const;

export const ActivitiesPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get('focus');

  const [categoryFilter, setCategoryFilter] = useState<'all' | ActivityCategory>('all');
  const [selectedActivity, setSelectedActivity] = useState<WellnessActivity>(
    () => WELLNESS_ACTIVITIES.find((a) => a.id === focusId) ?? WELLNESS_ACTIVITIES[0]!,
  );

  // Interactive breathing pacer state (single atomic object to stay pure under StrictMode)
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathState, setBreathState] = useState({
    phaseIdx: 0,
    secondsLeft: BREATH_PHASES[0].seconds as number,
    completedCycles: 0,
  });

  // Interactive step checklist & reflection note
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [completionNote, setCompletionNote] = useState('');
  const [completedNow, setCompletedNow] = useState(false);

  const [savedHistory, setSavedHistory] = useState<SavedActivityRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    listSavedActivities(user.uid, user.isDemo)
      .then(setSavedHistory)
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = window.setInterval(() => {
      setBreathState((prev) => {
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextIdx = (prev.phaseIdx + 1) % BREATH_PHASES.length;
        return {
          phaseIdx: nextIdx,
          secondsLeft: BREATH_PHASES[nextIdx]!.seconds,
          completedCycles: nextIdx === 0 ? prev.completedCycles + 1 : prev.completedCycles,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [breathingActive]);

  const selectActivity = (activity: WellnessActivity) => {
    setSelectedActivity(activity);
    setBreathingActive(false);
    setBreathState({
      phaseIdx: 0,
      secondsLeft: BREATH_PHASES[0].seconds,
      completedCycles: 0,
    });
    setCheckedSteps([]);
    setCompletionNote('');
    setCompletedNow(false);
    setStatusMessage(null);
    setError(null);
  };

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  const handleMarkCompleted = async (saveToRecord: boolean) => {
    setCompletedNow(true);
    setError(null);
    setStatusMessage(null);

    if (!saveToRecord || !user) {
      setStatusMessage('Marked complete for this session — take a quiet breath before moving on.');
      return;
    }

    setSaving(true);
    try {
      const saved = await saveCompletedActivity(user.uid, user.isDemo, {
        activityId: selectedActivity.id,
        title: selectedActivity.title,
        category: selectedActivity.category,
        note: completionNote.trim() || undefined,
      });
      setSavedHistory((prev) => [saved, ...prev]);
      setStatusMessage('Saved to your personal completed activities.');
    } catch {
      setError('Could not save this activity right now.');
    } finally {
      setSaving(false);
    }
  };

  const filteredActivities =
    categoryFilter === 'all'
      ? WELLNESS_ACTIVITIES
      : WELLNESS_ACTIVITIES.filter((a) => a.category === categoryFilter);

  const currentPhase = BREATH_PHASES[breathState.phaseIdx] ?? BREATH_PHASES[0];

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-fade-up">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
          Wellness Activities
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
          Practical, gentle resets for everyday moments
        </h1>
        <p className="text-sm sm:text-base text-ink-muted">
          Choose a short practice suited to your energy right now. These exercises support everyday
          grounding and self-reflection and are not medical treatments.
        </p>
      </header>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter activities by category">
        {CATEGORY_FILTERS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={categoryFilter === cat.id}
            onClick={() => setCategoryFilter(cat.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              categoryFilter === cat.id
                ? 'bg-deep-pink text-white shadow-atlas-soft'
                : 'bg-white border border-charcoal/15 text-ink-muted hover:border-deep-pink/40 hover:text-berry'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Library List */}
        <div className="lg:col-span-5 space-y-3">
          {filteredActivities.map((activity) => {
            const active = selectedActivity.id === activity.id;
            return (
              <button
                key={activity.id}
                type="button"
                onClick={() => selectActivity(activity)}
                className={`w-full rounded-atlas border p-4 text-left transition-all duration-200 ${
                  active
                    ? 'border-deep-pink bg-berry text-ivory shadow-atlas'
                    : 'border-charcoal/10 bg-white text-charcoal hover:border-deep-pink/35 hover:bg-pale-rose/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold uppercase tracking-wider ${
                      active ? 'text-blush' : 'text-deep-pink'
                    }`}
                  >
                    {activity.categoryLabel}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      active ? 'text-blush/90' : 'text-ink-muted'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {activity.durationMinutes} min
                  </span>
                </div>
                <h2 className="mt-1.5 font-editorial text-lg font-medium">{activity.title}</h2>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    active ? 'text-ivory/85' : 'text-ink-muted'
                  }`}
                >
                  {activity.purpose}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Interactive Practice Workspace */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-charcoal/10 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-deep-pink">
                  {selectedActivity.categoryLabel} · {selectedActivity.durationMinutes} min
                </span>
                <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-medium text-charcoal">
                  {selectedActivity.title}
                </h2>
              </div>
              {completedNow && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-3 py-1 text-xs font-semibold text-berry">
                  <CheckCircle2 className="h-4 w-4 text-deep-pink" aria-hidden="true" />
                  Completed
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-ink-muted">{selectedActivity.purpose}</p>

            {/* Interactive Breathing Pacer */}
            {selectedActivity.interactiveType === 'breathing-pacer' && (
              <div className="rounded-atlas bg-pale-rose p-6 text-center space-y-4 border border-deep-pink/15">
                <div
                  className={`mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-deep-pink/45 bg-white shadow-atlas-soft ${
                    breathingActive ? 'animate-breathe-aura' : ''
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-deep-pink">
                    {currentPhase.label}
                  </span>
                  <span className="mt-1 font-editorial text-4xl font-medium text-charcoal">
                    {breathState.secondsLeft}s
                  </span>
                </div>
                <p className="text-xs text-ink-muted">
                  Completed cycles: <strong className="text-berry">{breathState.completedCycles}</strong>
                </p>
                <div className="flex justify-center gap-3">
                  <Button
                    size="sm"
                    onClick={() => setBreathingActive((prev) => !prev)}
                  >
                    {breathingActive ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>Start breathing cadence</span>
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setBreathingActive(false);
                      setBreathState({
                        phaseIdx: 0,
                        secondsLeft: BREATH_PHASES[0].seconds,
                        completedCycles: 0,
                      });
                    }}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Reset</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Step-by-step interactive checklist */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Guided steps (tap each as you move through)
              </p>
              {selectedActivity.instructions.map((step, idx) => {
                const done = checkedSteps.includes(idx);
                return (
                  <button
                    key={step}
                    type="button"
                    aria-pressed={done}
                    onClick={() => toggleStep(idx)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-all ${
                      done
                        ? 'border-deep-pink/35 bg-pale-rose text-berry'
                        : 'border-charcoal/12 bg-ivory/40 text-charcoal hover:border-deep-pink/30 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        done ? 'bg-deep-pink text-white' : 'bg-blush text-berry'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </span>
                    <span className={done ? 'line-through opacity-80' : ''}>{step}</span>
                  </button>
                );
              })}
            </div>

            <p className="rounded-xl bg-blush/55 px-4 py-3 text-xs leading-relaxed text-charcoal border border-deep-pink/15">
              <strong className="text-berry">Gentle note:</strong> {selectedActivity.gentleNote}
            </p>

            {/* Optional Note + Completion Actions */}
            <div className="space-y-3 border-t border-charcoal/10 pt-4">
              <label
                htmlFor="activity-note"
                className="block text-xs font-medium text-ink-muted"
              >
                Optional note if saving (e.g. how you feel afterward)
              </label>
              <input
                id="activity-note"
                type="text"
                maxLength={240}
                value={completionNote}
                onChange={(e) => setCompletionNote(e.target.value)}
                placeholder="Optional one-line note..."
                className="w-full rounded-xl border border-charcoal/15 bg-ivory/40 px-3.5 py-2 text-sm text-charcoal focus:border-deep-pink focus:bg-white focus:outline-none"
              />

              {error && <StatusBanner kind="error" message={error} />}
              {statusMessage && <StatusBanner kind="success" message={statusMessage} />}

              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  isLoading={saving}
                  onClick={() => void handleMarkCompleted(true)}
                >
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                  <span>Complete &amp; Save Record</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => void handleMarkCompleted(false)}
                >
                  Mark Complete (Don’t Save)
                </Button>
              </div>
            </div>
          </Card>

          {savedHistory.length > 0 && (
            <Card tone="ivory" className="space-y-3">
              <h3 className="font-editorial text-lg font-medium text-charcoal">
                Recently Saved Practices
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm">
                {savedHistory.slice(0, 4).map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 border border-charcoal/10"
                  >
                    <div>
                      <span className="font-semibold text-charcoal">{item.title}</span>
                      {item.isSample && (
                        <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-[10px] font-semibold uppercase text-berry">
                          Sample Demo
                        </span>
                      )}
                      {item.note && <p className="text-xs text-ink-muted mt-0.5">{item.note}</p>}
                    </div>
                    <span className="text-xs text-ink-muted">
                      {new Date(item.completedAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
