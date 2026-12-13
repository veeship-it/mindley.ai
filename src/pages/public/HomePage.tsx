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
      {/* 1. Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-deep-pink/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-berry shadow-atlas-soft">
              <span className="h-2 w-2 rounded-full bg-hot-rose" />
              <span>Emotional Wellness &amp; Self-Reflection for Women and Girls</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-medium leading-[1.06] text-charcoal">
              Make space for what you <em className="italic text-deep-pink font-normal">feel</em>.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-ink-muted max-w-xl">
              A thoughtful, private sanctuary to check in with yourself, understand emotional
              patterns, and choose a gentle next step — one moment at a time.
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
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-berry hover:text-deep-pink hover:underline underline-offset-4 transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-hot-rose" aria-hidden="true" />
                  <span>Try Demo Experience</span>
                </button>
              )}
            </div>

            <div className="pt-5 border-t border-charcoal/10 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-deep-pink" aria-hidden="true" />
                Explicit consent before AI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-deep-pink" aria-hidden="true" />
                Zero streak guilt or ads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
                Non-clinical reflection tool
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3.5 animate-fade-up">
            <EmotionalAtlasVisual
              activeEmotions={activePreview.emotions}
              intensity={activePreview.intensity}
              caption="Your emotions form a personal landscape to explore — never labels that define you. Preview how the Atlas shifts."
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-ink-muted mr-1">Preview terrain:</span>
              {PREVIEW_STATES.map((state, idx) => (
                <button
                  key={state.label}
                  type="button"
                  onClick={() => setPreviewIdx(idx)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                    previewIdx === idx
                      ? 'bg-deep-pink text-white shadow-pink-glow'
                      : 'bg-white border border-charcoal/15 text-ink-muted hover:border-deep-pink/35 hover:text-berry'
                  }`}
                >
                  {state.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. The Emotional Wellness Problem */}
      <section className="border-y border-charcoal/10 bg-white py-16 lg:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
                Why MINDELY AI exists
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal leading-[1.15]">
                Not every heavy day needs a clinical label. First, you need room to breathe.
              </h2>
              <div className="atlas-editorial-rule w-28 pt-1" />
            </div>
            <div className="lg:col-span-7 space-y-4 text-base leading-relaxed text-ink-muted">
              <p>
                Women and girls carry quiet layers of expectation every day — academic pressure,
                workplace demands, family responsibilities, social comparison, transitions, and
                emotional fatigue.
              </p>
              <p>
                Too many wellness apps turn feelings into streak counters or drop you into an
                empty chatbot box that acts like a substitute therapist. MINDELY AI takes a calmer,
                more honest path: a guided reflection experience where your voice leads, AI stays
                optional, and your boundaries stay intact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How MINDELY AI Helps */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl space-y-3 mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
            How MINDELY AI helps
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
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
              body: 'Write freely in response to a gentle prompt grounded in your check-in, without pressure to perform.',
            },
            {
              step: '03',
              icon: Sparkles,
              title: 'Invite AI perspective',
              body: 'Only after explicit consent, Gemini returns a warm, structured reflection with possible themes and one gentle question.',
            },
            {
              step: '04',
              icon: Leaf,
              title: 'Choose one small step',
              body: 'Pick a realistic next step or breathing/grounding reset, and save your reflection privately if you wish.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="flex flex-col justify-between hover:border-deep-pink/30 hover:-translate-y-0.5 transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.18em] text-deep-pink">
                      {item.step}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pale-rose text-berry">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-editorial text-xl font-medium text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.body}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 4 & 5. Signature Reflection Space Preview + Check-in Experience */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20">
        <div className="grid gap-6 lg:grid-cols-12">
          <Card tone="berry" className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blush">
                <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                Signature Experience · Reflection Space
              </span>
              <h2 className="font-editorial text-3xl font-medium text-ivory">
                Guided self-reflection built around consent, clarity, and human agency.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-blush/90">
                More than a chat box. You see why each prompt appears, decide explicitly whether
                Gemini is invited in, and receive structured possibilities — never clinical claims
                or automated clichés.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-white/10 p-4 text-xs text-ivory/95 space-y-1.5">
                <p className="font-semibold text-blush">Structured reflection output</p>
                <p>• Warm acknowledgement in your words</p>
                <p>• Possible themes (never diagnoses)</p>
                <p>• One gentle question &amp; 1–2 practical steps</p>
              </div>
              <div className="rounded-xl bg-white/10 p-4 text-xs text-ivory/95 space-y-1.5">
                <p className="font-semibold text-blush">Emotional check-in integration</p>
                <p>• Multi-emotion selection (12 feelings)</p>
                <p>• Intensity &amp; optional energy tracking</p>
                <p>• Save with or without invoking AI</p>
              </div>
            </div>
          </Card>

          {/* 6 & 7. Insights + Wellness Activities */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Card tone="white" className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-berry">
                  <BarChart3 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-editorial text-2xl font-medium text-charcoal">
                  Personal Insights &amp; Growth
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Review your self-reported emotion frequency, intensity, and energy patterns over
                  weekly and monthly windows — without streak guilt or invented scores.
                </p>
              </div>
              <p className="text-xs font-medium text-berry border-t border-charcoal/10 pt-3">
                Charts reflect only your own recorded check-ins.
              </p>
            </Card>

            <Card tone="pale-rose" className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-deep-pink shadow-atlas-soft">
                  <Leaf className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-editorial text-2xl font-medium text-charcoal">
                  Grounded Wellness Activities
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Interactive 4-4-6 breathing cadences, 5-4-3-2-1 sensory grounding, self-compassion
                  prompts, and study/work-pressure resets built for real schedules.
                </p>
              </div>
              <p className="text-xs font-medium text-ink-muted border-t border-deep-pink/15 pt-3">
                Practical everyday resets — clearly presented without medical claims.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 8. Privacy & Safety Commitment */}
      <section className="border-t border-charcoal/10 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-8 md:grid-cols-2">
          <Card tone="ivory" className="space-y-3">
            <div className="flex items-center gap-2.5 text-charcoal">
              <Lock className="h-5 w-5 text-deep-pink" aria-hidden="true" />
              <h3 className="font-editorial text-2xl font-medium">Privacy &amp; Responsible AI</h3>
            </div>
            <p className="text-sm leading-relaxed text-ink-muted">
              Private journal entries are never sent to Gemini without your explicit consent action.
              We never log your reflection text in analytics or browser consoles, and you can export
              or delete your entries or account at any time.
            </p>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-deep-pink hover:text-berry hover:underline underline-offset-4"
            >
              <span>Read our privacy commitments</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>

          <Card tone="blush" className="space-y-3">
            <div className="flex items-center gap-2.5 text-charcoal">
              <ShieldAlert className="h-5 w-5 text-berry" aria-hidden="true" />
              <h3 className="font-editorial text-2xl font-medium">Clear Safety Boundaries</h3>
            </div>
            <p className="text-sm leading-relaxed text-charcoal/90">
              MINDELY AI is not a therapist, clinical tool, or crisis intervention service. If
              someone expresses immediate danger, abuse, or thoughts of self-harm, ordinary AI
              reflection pauses immediately to encourage real human and local emergency support.
            </p>
            <Link
              to="/safety"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-berry hover:underline underline-offset-4"
            >
              <span>Read safety &amp; support boundaries</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>
        </div>
      </section>

      {/* 9. Final Call to Action */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 text-center space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
          Feel · Reflect · Understand · Grow
        </p>
        <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
          Take two quiet minutes for yourself today.
        </h2>
        <p className="text-base text-ink-muted max-w-xl mx-auto">
          Start with a gentle emotional check-in, or explore the full workspace in Local Demo Mode
          before creating an account.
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
