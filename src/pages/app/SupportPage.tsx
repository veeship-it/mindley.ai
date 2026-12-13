import React, { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';

const REGION_PATHWAYS: {
  id: string;
  region: string;
  guidance: string;
}[] = [
  {
    id: 'general',
    region: 'Any country / region',
    guidance:
      'Use your country’s official emergency number if in immediate danger, contact your local hospital emergency department, or search verified local helplines through findahelpline.com (operated by Befrienders Worldwide & regional partners).',
  },
  {
    id: 'school-campus',
    region: 'Students (school, college, or university)',
    guidance:
      'Reach out to your school counsellor, campus health and counselling centre, student wellbeing advisor, or a trusted teacher. Many campuses offer confidential same-day drop-in support.',
  },
  {
    id: 'workplace',
    region: 'Workplace / Employee support',
    guidance:
      'Check if your employer or family health plan provides an Employee Assistance Program (EAP) or covered counselling sessions, or book an appointment with your primary care doctor (GP).',
  },
];

export const SupportPage: React.FC = () => {
  const { preferences } = useAuth();
  const [regionContext, setRegionContext] = useState<string>(
    preferences?.regionHint || 'general',
  );

  const selectedPathway =
    REGION_PATHWAYS.find((r) => r.id === regionContext) ?? REGION_PATHWAYS[0]!;

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      <header className="space-y-3 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
          Human &amp; Professional Support
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-charcoal">
          When an app is not enough, real human care matters most.
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
          MINDELY AI is built for everyday reflection. It cannot provide clinical therapy, assess
          physical risk, or intervene in a crisis. Here are grounded, reliable ways to connect with
          real people and qualified professionals.
        </p>
      </header>

      <StatusBanner
        kind="warning"
        title="Immediate Emergency Guidance"
        message="If you or someone with you is in immediate physical danger, thinking about ending your life, or experiencing abuse right now: please contact your local emergency services or go to the nearest hospital emergency department immediately."
      />

      {/* Region & Setting Pathway Selector */}
      <Card tone="berry" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-blush">
            <Globe className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium text-ivory">
              Region-aware &amp; life-setting pathways
            </h2>
          </div>
          <select
            aria-label="Choose your setting or region pathway"
            value={regionContext}
            onChange={(e) => setRegionContext(e.target.value)}
            className="rounded-full border border-white/25 bg-berry-dark px-4 py-2 text-xs sm:text-sm text-ivory focus:outline-none"
          >
            {REGION_PATHWAYS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.region}
              </option>
            ))}
          </select>
        </div>

        <p className="text-sm leading-relaxed text-blush/95">{selectedPathway.guidance}</p>

        <div className="flex flex-wrap gap-4 pt-1 text-xs">
          <a
            href="https://findahelpline.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 font-semibold text-ivory hover:bg-white/25 transition-colors"
          >
            <span>Find verified local helplines (findahelpline.com)</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://www.who.int/health-topics/mental-health"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 font-semibold text-ivory hover:bg-white/25 transition-colors"
          >
            <span>WHO Mental Health Information</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
        <p className="text-[11px] text-blush/75">
          Note: Rather than listing unverified telephone numbers that may vary by country or change
          over time, we link directly to official international directory routes and encourage
          using your country’s verified emergency services.
        </p>
      </Card>

      {/* Support Pillars */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-charcoal">
            <Users className="h-5 w-5 text-deep-pink" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">
              Reaching out to a trusted person
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-muted">
            Speaking first to someone who can be physically or directly available — a parent, sister,
            close friend, partner, teacher, or mentor — often breaks the isolation of carrying
            things silently.
          </p>
          <div className="rounded-xl bg-pale-rose p-3.5 text-xs text-charcoal space-y-1.5 border border-deep-pink/15">
            <p className="font-semibold text-berry">Simple ways to start the conversation:</p>
            <p>• “I don’t need you to fix anything, I just don’t want to be alone with this tonight.”</p>
            <p>• “I’ve been feeling really overwhelmed lately — could we sit together or talk?”</p>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-charcoal">
            <Stethoscope className="h-5 w-5 text-berry" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">
              Finding qualified mental health professionals
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted leading-relaxed">
            <li>
              • <strong className="text-charcoal">Primary care doctor / GP:</strong> A reliable first
              stop for referrals to licensed psychologists, therapists, or community clinics.
            </li>
            <li>
              • <strong className="text-charcoal">Licensed counsellors &amp; therapists:</strong> Look
              for practitioners registered with your national or state licensing board.
            </li>
            <li>
              • <strong className="text-charcoal">Youth &amp; community health clinics:</strong> Often
              offer sliding-scale or free support for young women and students.
            </li>
          </ul>
        </Card>

        <Card tone="ivory" className="space-y-3">
          <div className="flex items-center gap-2.5 text-charcoal">
            <ShieldAlert className="h-5 w-5 text-deep-pink" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">When AI is not sufficient</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted leading-relaxed">
            <li>• Persistent sadness, anxiety, or exhaustion interfering with daily life or sleep.</li>
            <li>• Thoughts of self-harm, hopelessness, or not wanting to keep living.</li>
            <li>• Feeling unsafe at home, in a relationship, or at school/work.</li>
            <li>• Trauma, disordered eating, or panic that feels unmanageable alone.</li>
          </ul>
        </Card>

        <Card tone="blush" className="space-y-3">
          <div className="flex items-center gap-2.5 text-berry">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">What to expect from MINDELY AI</h2>
          </div>
          <ul className="space-y-2 text-sm text-charcoal leading-relaxed">
            <li className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-deep-pink" aria-hidden="true" />
              <span>We never monitor messages continuously or dispatch emergency services.</span>
            </li>
            <li className="flex items-start gap-2">
              <PhoneCall className="h-4 w-4 shrink-0 mt-0.5 text-deep-pink" aria-hidden="true" />
              <span>
                In urgent moments, please contact a real person or verified local emergency service
                directly.
              </span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
