import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, HeartHandshake, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16 space-y-12">
      <header className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
          About MINDELY AI
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-aubergine">
          Designed for emotional clarity, not constant chatter.
        </h1>
        <p className="text-lg leading-relaxed text-ink-muted">
          MINDELY AI was created for women and girls who want a quiet, respectful space to pause,
          recognise what they are feeling, and reflect on everyday pressures without judgement or
          noise.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        <Card className="space-y-3">
          <Compass className="h-5 w-5 text-terracotta" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-medium text-aubergine">The Emotional Atlas</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            We treat feelings like terrain on a map: shifting elevations and currents worth noticing
            with curiosity rather than labels to hide.
          </p>
        </Card>
        <Card className="space-y-3">
          <HeartHandshake className="h-5 w-5 text-sage-dark" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-medium text-aubergine">Human Authority</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Technology should support self-understanding, never claim to know you better than you
            know yourself or replace trusted human care.
          </p>
        </Card>
        <Card className="space-y-3">
          <ShieldCheck className="h-5 w-5 text-aubergine" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-medium text-aubergine">Intentional AI</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            AI is optional, transparent, and consent-gated. You can check in, journal, and practise
            grounding activities completely without AI if you prefer.
          </p>
        </Card>
      </section>

      <section className="rounded-atlas border border-aubergine/10 bg-white p-8 space-y-4">
        <h2 className="font-editorial text-2xl font-medium text-aubergine">
          Who MINDELY AI is built for
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
          From students navigating exam expectations and social comparison, to young professionals
          balancing demanding workloads, to women moving through life transitions — everyday
          emotional strain deserves a gentle landing place before it builds into burnout.
        </p>
        <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
          MINDELY AI is an independent emotional wellness and self-reflection product. We do not
          claim clinical validation or medical partnerships, and we explicitly encourage reaching out
          to qualified professionals and trusted people whenever deeper support is needed.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link to="/how-it-works">
          <Button>Explore how it works</Button>
        </Link>
        <Link to="/safety">
          <Button variant="outline">Review safety boundaries</Button>
        </Link>
      </div>
    </div>
  );
};
