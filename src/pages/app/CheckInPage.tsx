import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Info } from 'lucide-react';
import {
  CONTEXT_TAG_OPTIONS,
  EMOTION_CATALOG,
  ENERGY_LABELS,
  INTENSITY_LABELS,
} from '../../../shared/emotions';
import type { EmotionId } from '../../../shared/types';
import { checkInInputSchema } from '../../../shared/validation';
import { EmotionalAtlasVisual } from '../../components/atlas/EmotionalAtlasVisual';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';
import { createCheckIn } from '../../services/storageService';

export const CheckInPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedEmotions, setSelectedEmotions] = useState<EmotionId[]>([]);
  const [otherEmotion, setOtherEmotion] = useState('');
  const [intensity, setIntensity] = useState<number>(3);
  const [energyLevel, setEnergyLevel] = useState<number | undefined>(undefined);
  const [contextTags, setContextTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const toggleEmotion = (id: EmotionId) => {
    setError(null);
    setSelectedEmotions((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 5) {
        setError('You can select up to 5 feelings for one check-in.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const toggleContextTag = (tag: string) => {
    setContextTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 6 ? [...prev, tag] : prev,
    );
  };

  const handleSave = async (proceedToReflection: boolean) => {
    if (!user) return;
    setError(null);

    const parsed = checkInInputSchema.safeParse({
      emotions: selectedEmotions,
      otherEmotion: selectedEmotions.includes('other') ? otherEmotion : undefined,
      intensity,
      energyLevel,
      contextTags,
      note: note.trim() ? note.trim() : undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your check-in entries.');
      return;
    }

    setSaving(true);
    try {
      const record = await createCheckIn(user.uid, user.isDemo, parsed.data);
      setSavedId(record.id);
      if (proceedToReflection) {
        navigate(`/reflection?checkInId=${encodeURIComponent(record.id)}`);
      }
    } catch {
      setError('Could not save your check-in right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-fade-up">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
          Step 1 · Daily Emotional Check-in
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
          What feels present for you right now?
        </h1>
        <p className="text-sm sm:text-base text-ink-muted">
          You can choose more than one feeling — emotions rarely arrive one at a time. Context and
          notes are completely optional.
        </p>
      </header>

      {error && <StatusBanner kind="error" message={error} />}
      {savedId && (
        <StatusBanner
          kind="success"
          title="Check-in saved to your private history"
          message="Would you like to carry these feelings into the Reflection Space or stay here?"
          action={
            <Button
              size="sm"
              onClick={() => navigate(`/reflection?checkInId=${encodeURIComponent(savedId)}`)}
            >
              Open Reflection Space
            </Button>
          }
        />
      )}

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Emotion Multi-Select */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-medium text-charcoal">
                1. Select what resonates (up to 5)
              </h2>
              <span className="rounded-full bg-pale-rose px-2.5 py-0.5 text-xs font-semibold text-berry">
                {selectedEmotions.length}/5 selected
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {EMOTION_CATALOG.map((emotion) => {
                const isSelected = selectedEmotions.includes(emotion.id);
                return (
                  <button
                    key={emotion.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleEmotion(emotion.id)}
                    className={`group flex flex-col items-start rounded-xl border p-3.5 text-left transition-all duration-200 active:scale-[0.98] ${
                      isSelected
                        ? 'border-deep-pink bg-deep-pink text-white shadow-pink-glow'
                        : 'border-charcoal/12 bg-ivory/60 text-charcoal hover:border-deep-pink/40 hover:bg-pale-rose/60'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{emotion.label}</span>
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0 transition-transform group-hover:scale-125"
                        style={{
                          backgroundColor: isSelected ? '#FCE4EC' : emotion.contourColor,
                        }}
                      />
                    </div>
                    <span
                      className={`mt-1 text-[11px] leading-snug ${
                        isSelected ? 'text-blush' : 'text-ink-muted'
                      }`}
                    >
                      {emotion.description}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedEmotions.includes('other') && (
              <div className="pt-2">
                <label
                  htmlFor="other-emotion-input"
                  className="block text-xs font-medium text-charcoal mb-1.5"
                >
                  Optional: put your own word on it
                </label>
                <input
                  id="other-emotion-input"
                  type="text"
                  maxLength={60}
                  value={otherEmotion}
                  onChange={(e) => setOtherEmotion(e.target.value)}
                  placeholder="e.g. bittersweet, guarded, restless"
                  className="w-full rounded-xl border border-charcoal/20 bg-white px-3.5 py-2 text-sm text-charcoal focus:border-deep-pink focus:outline-none"
                />
              </div>
            )}
          </Card>

          {/* Intensity & Energy */}
          <Card className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="font-editorial text-xl font-medium text-charcoal">
                  2. How strong does it feel?
                </h2>
                <span className="text-xs font-semibold text-deep-pink">
                  {intensity}/5 · {INTENSITY_LABELS[intensity]}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Emotional intensity">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={intensity === value}
                    onClick={() => setIntensity(value)}
                    className={`rounded-xl border py-2.5 text-center text-sm font-semibold transition-all ${
                      intensity === value
                        ? 'border-deep-pink bg-deep-pink text-white shadow-atlas-soft'
                        : 'border-charcoal/15 bg-ivory/60 text-charcoal hover:border-deep-pink/35 hover:bg-pale-rose'
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-charcoal/10 pt-5">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="font-editorial text-lg font-medium text-charcoal">
                  3. Energy level (optional)
                </h2>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-ink-muted">
                    {energyLevel ? `${energyLevel}/5 · ${ENERGY_LABELS[energyLevel]}` : 'Skipped'}
                  </span>
                  {energyLevel && (
                    <button
                      type="button"
                      onClick={() => setEnergyLevel(undefined)}
                      className="text-xs font-medium underline text-berry hover:text-deep-pink"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Energy level">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={energyLevel === value}
                    onClick={() => setEnergyLevel(value)}
                    className={`rounded-xl border py-2 text-center text-xs font-semibold transition-all ${
                      energyLevel === value
                        ? 'border-berry bg-blush text-berry'
                        : 'border-charcoal/15 bg-ivory/60 text-charcoal hover:border-deep-pink/35 hover:bg-pale-rose'
                    }`}
                  >
                    {ENERGY_LABELS[value]}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Optional Context & Note */}
          <Card className="space-y-5">
            <div>
              <h2 className="font-editorial text-lg font-medium text-charcoal mb-1">
                4. What might be shaping today? (optional)
              </h2>
              <p className="text-xs text-ink-muted mb-3">
                Feelings often have several overlapping layers — pick any that apply or skip this.
              </p>
              <div className="flex flex-wrap gap-2">
                {CONTEXT_TAG_OPTIONS.map((tag) => {
                  const active = contextTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleContextTag(tag)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-berry bg-berry text-white'
                          : 'border-charcoal/15 bg-ivory/60 text-ink-muted hover:border-deep-pink/40 hover:text-berry'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-charcoal/10 pt-4">
              <label
                htmlFor="checkin-note"
                className="block text-sm font-medium text-charcoal mb-1.5"
              >
                5. Optional private note
              </label>
              <textarea
                id="checkin-note"
                rows={3}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="A sentence or two for yourself — stored privately, never sent to AI here."
                className="w-full rounded-xl border border-charcoal/15 bg-ivory/40 px-4 py-3 text-sm text-charcoal focus:border-deep-pink focus:bg-white focus:outline-none"
              />
            </div>
          </Card>
        </div>

        {/* Right Sticky Summary & Save */}
        <div className="lg:col-span-5 lg:sticky lg:top-8 space-y-5">
          <EmotionalAtlasVisual
            activeEmotions={selectedEmotions.length > 0 ? selectedEmotions : ['calm']}
            intensity={intensity}
            compact
            caption="Your Emotional Atlas updates live as you name what feels present."
          />

          <Card tone="pale-rose" className="space-y-4">
            <div className="flex items-start gap-2.5 text-xs text-ink-muted">
              <Info className="h-4 w-4 shrink-0 text-deep-pink mt-0.5" aria-hidden="true" />
              <span>
                Saving this check-in stores it only in your private{' '}
                {user?.isDemo ? 'browser demo store' : 'Firestore workspace'}. Nothing is sent to
                Gemini AI on this step.
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <Button
                size="lg"
                className="w-full"
                isLoading={saving}
                loadingText="Saving check-in..."
                onClick={() => void handleSave(true)}
              >
                <span>Save &amp; Continue to Reflection Space</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                className="w-full"
                isLoading={saving}
                onClick={() => void handleSave(false)}
              >
                Save check-in only
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
