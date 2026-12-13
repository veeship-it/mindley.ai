import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, CheckSquare, Compass, Feather, Leaf, Lock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const STEPS = [
  {
    icon: Compass,
    title: '1. Daily Emotional Check-in',
    subtitle: 'Name what is present without pressure',
    description:
      'Choose one or several feelings (such as Calm, Overwhelmed, Uncertain, Exhausted, or Grateful), rate their intensity, and optionally note your energy level or life context. Every personal detail is optional.',
  },
  {
    icon: Feather,
    title: '2. Mindely Reflection Space',
    subtitle: 'Guided expression with explicit AI consent',
    description:
      'Your check-in flows smoothly into a calm writing prompt. Before anything is sent to Google Gemini, you review a clear disclosure and explicitly opt in. You receive structured, non-clinical possibilities and can ask for another perspective or skip AI altogether.',
  },
  {
    icon: Leaf,
    title: '3. Practical Wellness Activities',
    subtitle: 'Small, grounded resets for real life',
    description:
      'Pick a gentle next step or explore guided breathing, 5-4-3-2-1 grounding, self-compassion, or academic/work-pressure untangling. Save completed activities only if you want to keep a personal record.',
  },
  {
    icon: BarChart3,
    title: '4. Emotional Insights & Private Journal',
    subtitle: 'Notice patterns over time at your own pace',
    description:
      'Review your own self-reported mood and energy trends across weekly and monthly views, revisit or edit saved reflections in your private journal, and export or delete your records anytime.',
  },
];

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16 space-y-12 animate-fade-up">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
          How MINDELY AI Works
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-charcoal">
          One coherent reflection journey — always under your control.
        </h1>
        <p className="text-lg leading-relaxed text-ink-muted">
          You always know where you are, why a question is being asked, whether AI is involved, and
          whether anything is being saved.
        </p>
      </header>

      <div className="space-y-6">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <Card key={step.title} className="grid gap-6 md:grid-cols-12 items-start hover:border-deep-pink/25 transition-colors">
              <div className="md:col-span-4 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush text-berry">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-editorial text-xl font-medium text-charcoal">{step.title}</h2>
                  <p className="text-xs font-semibold text-deep-pink mt-0.5">{step.subtitle}</p>
                </div>
              </div>
              <p className="md:col-span-8 text-sm sm:text-base leading-relaxed text-ink-muted">
                {step.description}
              </p>
            </Card>
          );
        })}
      </div>

      <Card tone="pale-rose" className="grid gap-6 md:grid-cols-2 items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-berry">
            <Lock className="h-4 w-4 text-deep-pink" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Transparency Guarantee
            </span>
          </div>
          <h3 className="font-editorial text-2xl font-medium text-charcoal">
            Zero hidden data sharing
          </h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            If you simply want to track feelings locally or write in your journal without invoking
            Gemini, MINDELY AI works completely without sending text to an AI provider.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <Link to="/auth?mode=signup">
            <Button>
              <CheckSquare className="h-4 w-4" aria-hidden="true" />
              <span>Start your check-in</span>
            </Button>
          </Link>
          <Link to="/privacy">
            <Button variant="outline">Read Privacy Policy</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
