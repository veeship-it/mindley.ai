import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  Feather,
  Leaf,
  Lock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { EmotionalAtlasVisual } from '../../components/atlas/EmotionalAtlasVisual';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';
import type { EmotionId } from '../../../shared/types';

const PREVIEW_STATES: { label: string; emotions: EmotionId[]; intensity: number }[] = [
  { label: 'Calm & Grounded', emotions: ['calm', 'grateful'], intensity: 2 },
  { label: 'Stretched & Tired', emotions: ['overwhelmed', 'anxious'], intensity: 4 },
  { label: 'At a Crossroads', emotions: ['uncertain', 'hopeful'], intensity: 3 },
];

export const HomePage: React.FC = () => {
  const { user, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [previewIdx, setPreviewIdx] = useState(0);

  const activePreview = PREVIEW_STATES[previewIdx] ?? PREVIEW_STATES[0]!;

  const handleStartCheckIn = () => {
    if (user) {
      navigate('/check-in');
    } else {
      navigate('/auth?mode=signup&next=/check-in');
    }
  };

  const handleEnterDemo = async () => {
    await enterDemoMode();
    navigate('/check-in');
  };

  return (
    <div className="atlas-contour-bg">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-aubergine/15 bg-white px-3.5 py-1.5 text-xs font-medium text-aubergine">
              <span className="h-2 w-2 rounded-full bg-terracotta" />
              <span>Emotional Wellness &amp; Self-Reflection for Women and Girls</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.08] text-aubergine">
              Make space for what you feel.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-ink-muted max-w-xl">
              A thoughtful space to check in with yourself, understand your emotions, and find a
              gentle next step — one moment at a time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button size="lg" onClick={handleStartCheckIn}>
                <span>Begin your check-in</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Link to="/how-it-works">
                <Button variant="outline" size="lg">
                  Explore how it works
                </Button>
              </Link>
              {!user && (
                <button
                  type="button"
                  onClick={handleEnterDemo}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-terracotta-dark hover:underline underline-offset-4"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Try Demo Experience</span>
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-aubergine/10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-sage-dark" aria-hidden="true" />
                Explicit consent before AI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-sage-dark" aria-hidden="true" />
                Zero streak guilt or ads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                Non-clinical reflection tool
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <EmotionalAtlasVisual
              activeEmotions={activePreview.emotions}
              intensity={activePreview.intensity}
              caption="Your emotions are terrain to explore, not labels that define you. Preview how the Atlas shifts with what you name."
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-ink-muted mr-1">Preview terrain:</span>
              {PREVIEW_STATES.map((state, idx) => (
                <button
                  key={state.label}
                  type="button"
                  onClick={() => setPreviewIdx(idx)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    previewIdx === idx
                      ? 'bg-aubergine text-ivory'
                      : 'bg-white border border-aubergine/15 text-ink-muted hover:text-aubergine'
                  }`}
                >
                  {state.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why We Built This (The Problem) */}
      <section className="border-y border-aubergine/10 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
                Why MINDELY AI exists
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-aubergine">
                Not every hard day needs a diagnosis. Sometimes you first need room to breathe.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-base leading-relaxed text-ink-muted">
              <p>
                Women and girls carry quiet layers of pressure every day — academic expectations,
                workplace strain, family roles, social comparison, transitions, and emotional
                exhaustion.
              </p>
              <p>
                Most digital tools either turn feelings into streak counters or drop you into an
                empty chatbot box that acts like a substitute therapist. MINDELY AI takes a calmer,
                more honest path: a structured reflection journey where you stay in control of your
                words, your pace, and your privacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How MINDELY AI Works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl space-y-3 mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
            How it works
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-aubergine">
            A calm four-part rhythm, never a rigid script.
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              icon: Compass,
              title: 'Name what is present',
              body: 'Check in with multi-select feelings, intensity, energy level, and optional context — skipping anything you prefer to keep private.',
            },
            {
              step: '02',
              icon: Feather,
              title: 'Enter Reflection Space',
              body: 'Write freely in response to a gentle prompt grounded in what you checked in with, without pressure to perform.',
            },
            {
              step: '03',
              icon: Sparkles,
              title: 'Choose AI perspective',
              body: 'Only if you explicitly consent, Gemini offers a warm, structured reflection with possible themes and one gentle question.',
            },
            {
              step: '04',
              icon: Leaf,
              title: 'Take one small step',
              body: 'Select a realistic next action or short breathing/grounding practice, and save your reflection privately if you wish.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.18em] text-terracotta-dark">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-aubergine/75" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-editorial text-xl font-medium text-aubergine">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.body}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Feature Deep-Dives: Reflection Space, Insights, Activities */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card tone="aubergine" className="lg:col-span-1 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-lilac">
                Signature Experience
              </span>
              <h3 className="font-editorial text-2xl font-medium text-ivory">
                The Reflection Space
              </h3>
              <p className="text-sm leading-relaxed text-lilac/85">
                More than a chat box. You see why each prompt appears, decide whether AI is invited
                in, and receive structured possibilities — never diagnoses or clichés.
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-4 text-xs text-ivory/90 space-y-2">
              <p className="font-semibold text-lilac">Example reflection structure:</p>
              <p>• Warm acknowledgement in your own context</p>
              <p>• Possible themes (framed as possibilities)</p>
              <p>• One gentle question &amp; 1–2 practical steps</p>
            </div>
          </Card>

          <Card tone="white" className="flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac-soft text-aubergine">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-editorial text-2xl font-medium text-aubergine">
                Mood Awareness &amp; Insights
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Review your own check-in history across weeks and months: emotion frequency, energy
                shifts, and gentle pattern notes without artificial scores or streak pressure.
              </p>
            </div>
            <p className="text-xs text-ink-muted border-t border-aubergine/10 pt-3">
              Charts reflect only your self-reported entries — never invented benchmarks.
            </p>
          </Card>

          <Card tone="ivory" className="flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-soft text-aubergine">
                <Leaf className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-editorial text-2xl font-medium text-aubergine">
                Personalised Wellness Activities
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Interactive breathing cadences, 5-4-3-2-1 sensory grounding, self-compassion
                prompts, and study/work-pressure resets designed for real schedules.
              </p>
            </div>
            <p className="text-xs text-ink-muted border-t border-aubergine/10 pt-3">
              Practical everyday resets — clearly presented without medical claims.
            </p>
          </Card>
        </div>
      </section>

      {/* Privacy & Safety Section */}
      <section className="border-t border-aubergine/10 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-8 md:grid-cols-2">
          <Card tone="ivory" className="space-y-3">
            <div className="flex items-center gap-2.5 text-aubergine">
              <Lock className="h-5 w-5 text-sage-dark" aria-hidden="true" />
              <h3 className="font-editorial text-2xl font-medium">Privacy &amp; Responsible AI</h3>
            </div>
            <p className="text-sm leading-relaxed text-ink-muted">
              Private journal entries are never sent to Gemini without your explicit consent action.
              We never log your reflection text in analytics or browser consoles, and you can export
              or delete your entries or account at any time.
            </p>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta-dark hover:underline underline-offset-4"
            >
              <span>Read our privacy commitments</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>

          <Card tone="lilac" className="space-y-3">
            <div className="flex items-center gap-2.5 text-aubergine">
              <ShieldAlert className="h-5 w-5 text-terracotta-dark" aria-hidden="true" />
              <h3 className="font-editorial text-2xl font-medium">Clear Safety Boundaries</h3>
            </div>
            <p className="text-sm leading-relaxed text-ink">
              MINDELY AI is not a therapist, clinical tool, or crisis intervention service. If
              someone expresses immediate danger, abuse, or thoughts of self-harm, ordinary AI
              reflection pauses immediately to encourage real human and local emergency support.
            </p>
            <Link
              to="/safety"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-aubergine hover:underline underline-offset-4"
            >
              <span>Read safety &amp; support boundaries</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 text-center space-y-5">
        <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-aubergine">
          Take two quiet minutes for yourself today.
        </h2>
        <p className="text-base text-ink-muted max-w-xl mx-auto">
          Start with a simple emotional check-in, or explore the platform in local demo mode before
          creating an account.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" onClick={handleStartCheckIn}>
            Begin your check-in
          </Button>
          {!user && (
            <Button variant="outline" size="lg" onClick={handleEnterDemo}>
              Explore in Demo Mode
            </Button>
          )}
        </div>
      </section>
    </div>
  );
};
