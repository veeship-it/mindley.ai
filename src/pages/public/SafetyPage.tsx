import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, HeartHandshake, ShieldAlert } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBanner } from '../../components/ui/StatusBanner';

export const SafetyPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16 space-y-10">
      <header className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
          Safety &amp; Responsible AI
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-aubergine">
          Supportive reflection has clear boundaries.
        </h1>
        <p className="text-lg leading-relaxed text-ink-muted">
          Understanding what MINDELY AI can and cannot do is central to keeping women and girls
          safe.
        </p>
      </header>

      <StatusBanner
        kind="warning"
        title="If you are in immediate danger or crisis"
        message="MINDELY AI is not an emergency or crisis service and cannot contact emergency responders. Please reach out right away to your local emergency number, a trusted person nearby, or a verified local helpline."
        action={
          <Link to="/support">
            <Button variant="secondary" size="sm">
              View Support Guidance
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-aubergine">
            <AlertTriangle className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">What MINDELY AI does not do</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted leading-relaxed">
            <li>• It does not diagnose mental health conditions or prescribe medication.</li>
            <li>• It does not provide clinical therapy or medical advice.</li>
            <li>• It does not monitor your journal entries continuously in the background.</li>
            <li>• It cannot verify physical safety or dispatch emergency help.</li>
          </ul>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-aubergine">
            <ShieldAlert className="h-5 w-5 text-aubergine" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">How our safety safeguard works</h2>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed">
            We combine deterministic pattern checks on both the client and server with AI output
            screening. If an entry expresses thoughts of self-harm, immediate danger, or abuse, the
            ordinary reflection flow stops calmly and points toward human and local emergency care.
          </p>
          <p className="text-xs text-ink-muted">
            Automated safety detection is imperfect and is never a substitute for human judgement or
            professional support.
          </p>
        </Card>
      </div>

      <Card tone="sage" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-aubergine">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">Need someone in your corner?</h2>
          </div>
          <p className="text-sm text-ink">
            Visit our Support page for guidance on talking to a trusted person, finding qualified
            professionals, and locating verified local directories.
          </p>
        </div>
        <Link to="/support" className="shrink-0">
          <Button>Open Support Guide</Button>
        </Link>
      </Card>
    </div>
  );
};
