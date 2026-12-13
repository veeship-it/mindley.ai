import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Info, Lock, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { useAuth } from '../../context/AuthContext';

type AuthMode = 'login' | 'signup' | 'reset';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialModeParam = searchParams.get('mode');
  const nextQuery = searchParams.get('next');
  const location = useLocation();
  const navigate = useNavigate();

  const fromState =
    typeof location.state === 'object' &&
    location.state !== null &&
    'from' in location.state &&
    typeof (location.state as { from?: unknown }).from === 'string'
      ? (location.state as { from: string }).from
      : null;

  const targetAfterAuth = nextQuery || fromState || '/dashboard';

  const { login, signUp, resetPassword, enterDemoMode, firebaseReady, user } = useAuth();

  const [mode, setMode] = useState<AuthMode>(
    initialModeParam === 'signup'
      ? 'signup'
      : initialModeParam === 'reset'
        ? 'reset'
        : 'login',
  );
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    if (mode !== 'reset' && password.length < 6) {
      setErrorMessage('Please enter a password of at least 6 characters.');
      return;
    }

    if (mode === 'signup' && !displayName.trim()) {
      setErrorMessage('Please enter a first name or preferred nickname.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        navigate(targetAfterAuth, { replace: true });
      } else if (mode === 'signup') {
        await signUp(email, password, displayName);
        navigate(targetAfterAuth, { replace: true });
      } else {
        await resetPassword(email);
        setSuccessMessage(
          'If an account exists for that email, a password recovery link has been sent.',
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to complete authentication.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnterDemo = async () => {
    setErrorMessage(null);
    await enterDemoMode();
    navigate(targetAfterAuth, { replace: true });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Auth Form Column */}
        <div className="lg:col-span-7">
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-dark">
                Private Access
              </p>
              <h1 className="font-editorial text-3xl font-medium text-aubergine">
                {mode === 'login' && 'Welcome back to your Atlas'}
                {mode === 'signup' && 'Create your private space'}
                {mode === 'reset' && 'Reset your password'}
              </h1>
              <p className="text-sm text-ink-muted">
                {mode === 'login' && 'Sign in with your Firebase account to access your saved reflections.'}
                {mode === 'signup' && 'Your check-ins and reflections are stored privately under your account.'}
                {mode === 'reset' && 'Enter your account email and we will send a recovery link.'}
              </p>
            </div>

            {user && !user.isDemo && (
              <StatusBanner
                kind="info"
                message={`You are already signed in as ${user.displayName}.`}
                action={
                  <Link to="/dashboard">
                    <Button size="sm">Go to Dashboard</Button>
                  </Link>
                }
              />
            )}

            {!firebaseReady && (
              <StatusBanner
                kind="warning"
                title="Firebase credentials not configured in this environment"
                message="Production authentication is inactive until VITE_FIREBASE_* environment variables are provided. You can still explore the complete platform right now using Local Demo Mode."
              />
            )}

            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-3 rounded-full bg-ivory-warm p-1 text-xs font-medium"
            >
              {(
                [
                  { id: 'login', label: 'Sign in' },
                  { id: 'signup', label: 'Create account' },
                  { id: 'reset', label: 'Reset password' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => {
                    setMode(tab.id);
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className={`rounded-full py-2 px-3 transition-colors ${
                    mode === tab.id
                      ? 'bg-aubergine text-ivory shadow-atlas-soft'
                      : 'text-ink-muted hover:text-aubergine'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {errorMessage && <StatusBanner kind="error" message={errorMessage} />}
            {successMessage && <StatusBanner kind="success" message={successMessage} />}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-display-name"
                    className="block text-sm font-medium text-aubergine mb-1.5"
                  >
                    Preferred first name or nickname
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    autoComplete="given-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Maya"
                    disabled={!firebaseReady || submitting}
                    className="w-full rounded-xl border border-aubergine/20 bg-ivory/40 px-4 py-2.5 text-sm text-ink focus:border-terracotta focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-aubergine mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={!firebaseReady || submitting}
                  className="w-full rounded-xl border border-aubergine/20 bg-ivory/40 px-4 py-2.5 text-sm text-ink focus:border-terracotta focus:bg-white focus:outline-none disabled:opacity-60"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-aubergine mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    disabled={!firebaseReady || submitting}
                    className="w-full rounded-xl border border-aubergine/20 bg-ivory/40 px-4 py-2.5 text-sm text-ink focus:border-terracotta focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                isLoading={submitting}
                loadingText="Please wait..."
                disabled={!firebaseReady}
              >
                {mode === 'login' && 'Sign in to MINDELY AI'}
                {mode === 'signup' && 'Create private account'}
                {mode === 'reset' && 'Send password reset email'}
              </Button>
            </form>

            <p className="flex items-start gap-2 text-xs text-ink-muted pt-2 border-t border-aubergine/10">
              <Lock className="h-4 w-4 shrink-0 text-sage-dark mt-0.5" aria-hidden="true" />
              <span>
                By continuing, you acknowledge our{' '}
                <Link to="/privacy" className="underline hover:text-aubergine">
                  Privacy Commitments
                </Link>{' '}
                and{' '}
                <Link to="/safety" className="underline hover:text-aubergine">
                  Safety Boundaries
                </Link>
                .
              </span>
            </p>
          </Card>
        </div>

        {/* Clearly Labelled Demo Mode Column */}
        <div className="lg:col-span-5 space-y-5">
          <Card tone="lilac" className="p-6 sm:p-7 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-aubergine">
              <Sparkles className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
              <span>Development / Demo Experience</span>
            </div>
            <h2 className="font-editorial text-2xl font-medium text-aubergine">
              Explore MINDELY AI without an account
            </h2>
            <p className="text-sm leading-relaxed text-ink">
              Want to walk through the emotional check-in, Reflection Space, insights, and
              wellness activities right away? Enter our clearly labelled Local Demo Mode.
            </p>
            <ul className="space-y-2 text-xs text-ink-muted">
              <li className="flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 text-aubergine mt-0.5" aria-hidden="true" />
                <span>
                  Demo entries are stored locally in this browser only — never claimed as real
                  cloud authentication.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 text-aubergine mt-0.5" aria-hidden="true" />
                <span>
                  You can optionally load clearly-badged sample history on the Insights page or
                  start completely fresh.
                </span>
              </li>
            </ul>
            <Button variant="secondary" className="w-full" onClick={handleEnterDemo}>
              <span>Enter Demo Experience</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
