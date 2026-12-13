import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  Check,
  Feather,
  HeartHandshake,
  Lock,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { EMOTION_CATALOG, EMOTION_MAP } from '../../../shared/emotions';
import { assessSafetyRisk, buildSafetyInterventionPayload } from '../../../shared/safety';
import type {
  AIReflectionStructured,
  CheckInRecord,
  EmotionId,
  ReflectionApiResponse,
} from '../../../shared/types';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';
import { requestAIReflection } from '../../services/aiService';
import { createReflection, listCheckIns } from '../../services/storageService';

function getReflectionPrompt(emotions: EmotionId[]): { prompt: string; followUp: string } {
  const primary = emotions[0];
  switch (primary) {
    case 'overwhelmed':
    case 'anxious':
      return {
        prompt:
          'What feels like the loudest or heaviest weight on your mind right now, even if it is hard to put neatly into words?',
        followUp: 'If you set one expectation down for the next hour, what would feel lighter?',
      };
    case 'sad':
    case 'lonely':
      return {
        prompt:
          'What has been feeling tender or missing lately? You can share as little or as much as feels safe.',
        followUp: 'Who or what usually helps you feel even slightly less alone?',
      };
    case 'exhausted':
    case 'frustrated':
      return {
        prompt:
          'Where has your energy been going today, and what feels like it has been stretching you thin?',
        followUp: 'What small boundary or rest would feel realistic tonight?',
      };
    case 'calm':
    case 'hopeful':
    case 'happy':
    case 'grateful':
      return {
        prompt:
          'What helped create this steadier or brighter moment today, and what do you want to remember about it?',
        followUp: 'How could you protect a little more space for what supports you this week?',
      };
    default:
      return {
        prompt:
          'Take a quiet minute to describe what today feels like from your own perspective.',
        followUp: 'What feels most important to honour about where you are right now?',
      };
  }
}

export const ReflectionSpacePage: React.FC = () => {
  const { user, preferences, getAuthToken } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const requestedCheckInId = searchParams.get('checkInId');

  const [linkedCheckIn, setLinkedCheckIn] = useState<CheckInRecord | null>(null);
  const [emotions, setEmotions] = useState<EmotionId[]>(['uncertain']);
  const [title, setTitle] = useState('');
  const [userEntry, setUserEntry] = useState('');
  const [followUpAnswer, setFollowUpAnswer] = useState('');
  const [showFollowUp, setShowFollowUp] = useState(false);

  const [aiConsentChecked, setAiConsentChecked] = useState<boolean>(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<AIReflectionStructured | null>(null);
  const [aiModel, setAiModel] = useState<string | undefined>(undefined);
  const [perspectiveCount, setPerspectiveCount] = useState(0);
  const [selectedNextStep, setSelectedNextStep] = useState<string>('');

  const [safetyIntervention, setSafetyIntervention] = useState<
    ReflectionApiResponse['safety'] | null
  >(null);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);

  useEffect(() => {
    if (preferences) {
      setAiConsentChecked(preferences.aiConsentDefault);
    }
  }, [preferences]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadCheckInContext() {
      if (!user) return;
      try {
        const all = await listCheckIns(user.uid, user.isDemo);
        if (!active || all.length === 0) return;

        const match = requestedCheckInId
          ? all.find((c) => c.id === requestedCheckInId) ?? all[0]
          : all[0];

        if (match) {
          setLinkedCheckIn(match);
          setEmotions(match.emotions);
          if (match.note && !userEntry) {
            setUserEntry(match.note);
          }
        }
      } catch {
        // Non-blocking: user can still reflect freely without linked check-in
      }
    }

    void loadCheckInContext();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, requestedCheckInId]);

  const prompts = getReflectionPrompt(emotions);

  const toggleEmotion = (id: EmotionId) => {
    setEmotions((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return prev.length < 5 ? [...prev, id] : prev;
    });
  };

  const handleRequestAI = async (nextAttempt = 1) => {
    if (!user) return;
    setAiError(null);
    setSaveMessage(null);

    const trimmedEntry = userEntry.trim();
    if (trimmedEntry.length < 10) {
      setAiError('Please write at least a few words (10+ characters) before inviting an AI perspective.');
      return;
    }

    if (!aiConsentChecked) {
      setAiError(
        'Please confirm explicit AI consent above before sending your reflection text to Gemini.',
      );
      return;
    }

    const combinedText = `${trimmedEntry}\n${followUpAnswer.trim()}`;
    const localSafety = assessSafetyRisk(combinedText);
    if (localSafety.isHighRisk) {
      setSafetyIntervention(buildSafetyInterventionPayload(localSafety));
      setAiResponse(null);
      return;
    }

    setAiLoading(true);
    try {
      const token = await getAuthToken();
      const result = await requestAIReflection(
        {
          emotions,
          intensity: linkedCheckIn?.intensity,
          energyLevel: linkedCheckIn?.energyLevel,
          contextTags: linkedCheckIn?.contextTags,
          userEntry: trimmedEntry,
          followUpQuestion: showFollowUp ? prompts.followUp : undefined,
          followUpAnswer: showFollowUp && followUpAnswer.trim() ? followUpAnswer.trim() : undefined,
          explicitConsent: true,
          preferredTone: preferences?.preferredTone ?? 'gentle',
          perspectiveAttempt: nextAttempt,
        },
        { authToken: token, isDemo: user.isDemo },
      );

      if (result.status === 'safety_intervention' && result.safety) {
        setSafetyIntervention(result.safety);
        setAiResponse(null);
        return;
      }

      if (result.status === 'ok' && result.reflection) {
        setSafetyIntervention(null);
        setAiResponse(result.reflection);
        setAiModel(result.model);
        setPerspectiveCount(nextAttempt);
        if (!selectedNextStep && result.reflection.practicalNextSteps[0]) {
          setSelectedNextStep(result.reflection.practicalNextSteps[0]);
        }
      }
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : 'Could not reach the AI reflection service right now.',
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveReflection = async () => {
    if (!user) return;
    setSaveError(null);
    setSaveMessage(null);

    const trimmedEntry = userEntry.trim();
    if (trimmedEntry.length < 5) {
      setSaveError('Please write a few words before saving to your journal.');
      return;
    }

    const derivedTitle =
      title.trim() ||
      `${emotions.map((id) => EMOTION_MAP[id]?.label ?? id).slice(0, 2).join(' & ')} reflection`;

    setSaving(true);
    try {
      await createReflection(user.uid, user.isDemo, {
        checkInId: linkedCheckIn?.id,
        emotions,
        title: derivedTitle.slice(0, 120),
        userEntry: trimmedEntry,
        followUpQuestion: showFollowUp ? prompts.followUp : undefined,
        followUpAnswer: showFollowUp && followUpAnswer.trim() ? followUpAnswer.trim() : undefined,
        aiConsentGiven: Boolean(aiResponse),
        aiResponse: aiResponse ?? undefined,
        safetyTriggered: Boolean(safetyIntervention),
        selectedNextStep: selectedNextStep || undefined,
        perspectiveCount,
      });
      setSaveMessage('Saved privately to My Journal.');
    } catch {
      setSaveError('Could not save your reflection right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDiscard = () => {
    setTitle('');
    setUserEntry('');
    setFollowUpAnswer('');
    setAiResponse(null);
    setSafetyIntervention(null);
    setSelectedNextStep('');
    setPerspectiveCount(0);
    setAiError(null);
    setSaveMessage(null);
    setSaveError(null);
    setDiscardOpen(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
            Signature Experience · Mindely Reflection Space
          </p>
          <span className="rounded-full bg-pale-rose border border-blush-deep/60 px-3 py-1 text-[11px] font-semibold text-berry">
            Consent-gated · Non-clinical
          </span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
          A quiet room to hear yourself clearly.
        </h1>
        <p className="text-sm sm:text-base text-ink-muted max-w-2xl">
          You decide what to express, whether to invite an AI perspective, and whether to save this
          reflection afterward.
        </p>
      </header>

      {/* Safety Intervention Pathway */}
      {safetyIntervention && (
        <Card
          tone="white"
          className="border-2 border-deep-pink p-6 sm:p-8 space-y-5"
          aria-live="assertive"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush text-deep-pink">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-deep-pink">
                Safety First · Pausing Reflection Flow
              </p>
              <h2 className="font-editorial text-2xl font-medium text-charcoal">
                You deserve real human care right now
              </h2>
            </div>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-charcoal">
            {safetyIntervention.message}
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-pale-rose p-4 space-y-2 border border-deep-pink/15">
              <p className="text-xs font-semibold uppercase tracking-wider text-berry">
                Immediate human steps
              </p>
              <ul className="space-y-2 text-sm text-charcoal leading-relaxed">
                {safetyIntervention.immediateSteps.map((step) => (
                  <li key={step}>• {step}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-ivory-warm p-4 space-y-2 border border-charcoal/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Verified support pathways
              </p>
              <ul className="space-y-2 text-sm text-charcoal leading-relaxed">
                {safetyIntervention.supportPathways.map((pathway) => (
                  <li key={pathway}>• {pathway}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-ink-muted border-t border-charcoal/10 pt-3">
            {safetyIntervention.platformLimitations}
          </p>

          <div className="flex flex-wrap gap-3">
            <Link to="/support">
              <Button>
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                <span>Open Full Support Guide</span>
              </Button>
            </Link>
            <Button variant="outline" onClick={() => setSafetyIntervention(null)}>
              Edit my text
            </Button>
          </div>
        </Card>
      )}

      {/* Emotional Context Bar */}
      <Card tone="pale-rose" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-berry">
            {linkedCheckIn
              ? 'Grounded in your recent check-in:'
              : 'Feelings in focus for this reflection:'}
          </p>
          <Link
            to="/check-in"
            className="text-xs font-semibold text-deep-pink hover:underline"
          >
            Update check-in
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {EMOTION_CATALOG.map((emotion) => {
            const active = emotions.includes(emotion.id);
            return (
              <button
                key={emotion.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleEmotion(emotion.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-150 ${
                  active
                    ? 'bg-deep-pink text-white shadow-atlas-soft'
                    : 'bg-white border border-charcoal/12 text-ink-muted hover:border-deep-pink/40 hover:text-berry'
                }`}
              >
                {emotion.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Guided Reflection Composer */}
      {!safetyIntervention && (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <Card className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-deep-pink">
                  <Feather className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                    Guided Prompt
                  </span>
                </div>
                <p className="font-editorial text-xl sm:text-2xl text-charcoal leading-snug">
                  {prompts.prompt}
                </p>
                <p className="text-xs text-ink-muted">
                  Why we ask this: putting scattered thoughts into your own words helps separate
                  what you feel from self-judgement.
                </p>
              </div>

              <div>
                <label
                  htmlFor="reflection-title"
                  className="block text-xs font-medium text-ink-muted mb-1"
                >
                  Optional reflection title
                </label>
                <input
                  id="reflection-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Evening pause after studio critique"
                  className="w-full rounded-xl border border-charcoal/15 bg-ivory/40 px-3.5 py-2 text-sm text-charcoal focus:border-deep-pink focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reflection-entry"
                  className="block text-sm font-medium text-charcoal mb-1.5"
                >
                  Your reflection
                </label>
                <textarea
                  id="reflection-entry"
                  rows={7}
                  maxLength={3000}
                  value={userEntry}
                  onChange={(e) => setUserEntry(e.target.value)}
                  placeholder="Write freely at your own pace. Nothing leaves your browser until you explicitly consent or choose to save..."
                  className="w-full rounded-xl border border-charcoal/15 bg-ivory/40 px-4 py-3.5 text-sm sm:text-base leading-relaxed text-charcoal focus:border-deep-pink focus:bg-white focus:outline-none"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-muted">
                  <span>{userEntry.length}/3,000 characters</span>
                  <button
                    type="button"
                    onClick={() => setShowFollowUp((prev) => !prev)}
                    className="font-semibold text-berry hover:text-deep-pink hover:underline"
                  >
                    {showFollowUp ? 'Hide optional follow-up' : '+ Add optional follow-up prompt'}
                  </button>
                </div>
              </div>

              {showFollowUp && (
                <div className="rounded-xl bg-pale-rose p-4 space-y-2 border border-deep-pink/15">
                  <label
                    htmlFor="reflection-followup"
                    className="block text-sm font-medium text-charcoal"
                  >
                    {prompts.followUp}
                  </label>
                  <textarea
                    id="reflection-followup"
                    rows={2}
                    maxLength={1500}
                    value={followUpAnswer}
                    onChange={(e) => setFollowUpAnswer(e.target.value)}
                    placeholder="Optional response..."
                    className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2 text-sm text-charcoal focus:border-deep-pink focus:outline-none"
                  />
                </div>
              )}

              {/* Explicit AI Consent Gate */}
              <div className="rounded-xl border border-deep-pink/25 bg-pale-rose/85 p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Lock className="h-4 w-4 shrink-0 text-deep-pink mt-0.5" aria-hidden="true" />
                  <div className="text-xs leading-relaxed text-charcoal">
                    <p className="font-semibold text-berry">
                      Explicit Consent for Gemini AI Reflection (Optional)
                    </p>
                    <p className="mt-0.5 text-ink-muted">
                      Your reflection text is never sent automatically. Only check this box if you
                      would like MINDELY AI to send this entry through our secure server route to
                      Google Gemini for a supportive perspective.
                    </p>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs font-semibold text-charcoal">
                  <input
                    type="checkbox"
                    checked={aiConsentChecked}
                    onChange={(e) => {
                      setAiConsentChecked(e.target.checked);
                      setAiError(null);
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-charcoal/30 text-deep-pink focus:ring-deep-pink"
                  />
                  <span>
                    I consent to sending this reflection to Google Gemini to generate a structured,
                    non-clinical reflection.
                  </span>
                </label>
              </div>

              {aiError && <StatusBanner kind="error" message={aiError} />}
              {saveError && <StatusBanner kind="error" message={saveError} />}
              {saveMessage && (
                <StatusBanner
                  kind="success"
                  message={saveMessage}
                  action={
                    <Link to="/journal">
                      <Button size="sm" variant="outline">
                        View in Journal
                      </Button>
                    </Link>
                  }
                />
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  isLoading={aiLoading}
                  loadingText="Listening thoughtfully..."
                  onClick={() => void handleRequestAI(perspectiveCount + 1)}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {aiResponse ? 'Request another AI perspective' : 'Invite AI Reflection'}
                  </span>
                </Button>

                <Button
                  variant="secondary"
                  isLoading={saving}
                  loadingText="Saving..."
                  onClick={() => void handleSaveReflection()}
                >
                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Save to Journal</span>
                </Button>

                {(userEntry.trim().length > 0 || aiResponse) && (
                  <Button variant="ghost" onClick={() => setDiscardOpen(true)}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Discard</span>
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {/* Right Column: AI Response Display */}
          <div className="lg:col-span-5 space-y-5">
            {aiLoading ? (
              <Card className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-deep-pink">
                  Preparing your reflection
                </p>
                <LoadingSkeleton lines={6} />
              </Card>
            ) : aiResponse ? (
              <Card tone="white" className="space-y-5 border-deep-pink/25 animate-fade-up">
                <div className="flex items-center justify-between gap-2 border-b border-charcoal/10 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-deep-pink">
                      MINDELY Reflection · Perspective #{perspectiveCount}
                    </p>
                    {aiModel && (
                      <p className="text-[11px] text-ink-muted">Generated via {aiModel}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRequestAI(perspectiveCount + 1)}
                    className="inline-flex items-center gap-1 rounded-full bg-pale-rose px-3 py-1 text-xs font-semibold text-berry hover:bg-blush"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>Another angle</span>
                  </button>
                </div>

                <div className="space-y-4 text-sm leading-relaxed text-charcoal">
                  <div>
                    <p className="font-semibold text-berry">{aiResponse.acknowledgement}</p>
                    <p className="mt-2 text-ink-muted">{aiResponse.reflection}</p>
                  </div>

                  <div className="rounded-xl bg-ivory-warm p-4 space-y-2 border border-charcoal/8">
                    <p className="text-xs font-semibold uppercase tracking-wider text-berry">
                      Possible themes to notice
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-ink-muted">
                      {aiResponse.possibleThemes.map((theme) => (
                        <li key={theme}>• {theme}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-pale-rose p-4 space-y-1 border border-deep-pink/15">
                    <p className="text-xs font-semibold uppercase tracking-wider text-deep-pink">
                      A gentle question
                    </p>
                    <p className="font-editorial text-base text-charcoal">
                      {aiResponse.gentleQuestion}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                      Choose one small next step (optional)
                    </p>
                    <div className="space-y-2">
                      {aiResponse.practicalNextSteps.map((step) => {
                        const chosen = selectedNextStep === step;
                        return (
                          <button
                            key={step}
                            type="button"
                            aria-pressed={chosen}
                            onClick={() => setSelectedNextStep(chosen ? '' : step)}
                            className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs sm:text-sm transition-all ${
                              chosen
                                ? 'border-deep-pink bg-blush/70 text-berry font-semibold'
                                : 'border-charcoal/15 bg-white text-charcoal hover:border-deep-pink/35 hover:bg-pale-rose/50'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                chosen
                                  ? 'border-deep-pink bg-deep-pink text-white'
                                  : 'border-charcoal/30'
                              }`}
                            >
                              {chosen && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                            </span>
                            <span>{step}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-xs italic text-ink-muted border-t border-charcoal/10 pt-3">
                    {aiResponse.authorityReminder}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    onClick={() => void handleSaveReflection()}
                    isLoading={saving}
                  >
                    Save reflection &amp; next step
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate('/activities')}
                  >
                    <span>Try a grounding activity</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ) : (
              <Card tone="ivory" className="space-y-4">
                <h2 className="font-editorial text-xl font-medium text-charcoal">
                  How AI reflections work here
                </h2>
                <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed">
                  <li>
                    • <strong className="text-charcoal">Never automatic:</strong> Gemini only runs
                    after you opt in and click <em>Invite AI Reflection</em>.
                  </li>
                  <li>
                    • <strong className="text-charcoal">Grounded in your words:</strong> Responses
                    reflect your check-in context and offer possibilities, never diagnoses.
                  </li>
                  <li>
                    • <strong className="text-charcoal">Your voice stays central:</strong> You can
                    save your journal entry without using AI at all.
                  </li>
                </ul>
              </Card>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={discardOpen}
        title="Discard this reflection draft?"
        description="Your unsaved reflection text and any generated perspective in this session will be cleared. Saved journal entries are unaffected."
        confirmLabel="Discard draft"
        onConfirm={handleConfirmDiscard}
        onCancel={() => setDiscardOpen(false)}
      />
    </div>
  );
};
