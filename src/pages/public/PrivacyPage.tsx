import React from 'react';
import { Link } from 'react-router-dom';
import { Database, EyeOff, Lock, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16 space-y-10">
      <header className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
          Privacy &amp; Data Ownership
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-aubergine">
          Your reflections belong to you.
        </h1>
        <p className="text-lg leading-relaxed text-ink-muted">
          Emotional self-reflection requires real trust. Here is exactly what MINDELY AI stores,
          when AI is involved, and how you control or delete every record.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-aubergine">
            <Database className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">What data is stored</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted leading-relaxed">
            <li>• Account email &amp; chosen display name (via Firebase Authentication).</li>
            <li>• Emotional check-ins you explicitly save (feelings, intensity, optional notes).</li>
            <li>• Reflections and completed wellness activities you choose to keep.</li>
            <li>• Your privacy and AI consent preferences.</li>
          </ul>
          <p className="text-xs text-ink-muted pt-2 border-t border-aubergine/10">
            In Local Demo Mode, entries stay solely in your browser’s local storage and are never
            written to Firestore.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-aubergine">
            <Lock className="h-5 w-5 text-sage-dark" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">What is sent to Gemini AI</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted leading-relaxed">
            <li>
              • <strong>Only after explicit action:</strong> Nothing is sent to Gemini unless you
              check the consent confirmation and click to request a reflection.
            </li>
            <li>
              • Only the current reflection prompt, selected feelings, intensity/energy numbers, and
              preferred tone are transmitted — never your email or full journal history.
            </li>
            <li>
              • Requests pass through a secure server-side API route; Gemini API credentials are
              never exposed in browser code.
            </li>
          </ul>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-aubergine">
            <EyeOff className="h-5 w-5 text-aubergine" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">What we never do</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted leading-relaxed">
            <li>• Never log private journal entries in browser consoles, URLs, or analytics.</li>
            <li>• Never sell personal entries or show targeted advertising.</li>
            <li>• Never expose one user’s Firestore documents to another user.</li>
            <li>• Never store passwords in Cloud Firestore.</li>
          </ul>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-aubergine">
            <Trash2 className="h-5 w-5 text-terracotta-dark" aria-hidden="true" />
            <h2 className="font-editorial text-xl font-medium">How you control or delete data</h2>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed">
            Inside <strong>Settings</strong>, you can export your check-ins, reflections, and
            activities as JSON, delete individual journal entries, wipe all reflections or
            check-ins, or delete your entire account and associated Firestore records.
          </p>
          <div className="pt-2">
            <Link to="/settings">
              <Button variant="outline" size="sm">
                Go to Privacy Settings
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
