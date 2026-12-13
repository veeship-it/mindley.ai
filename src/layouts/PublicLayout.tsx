import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { BrandMark } from '../components/atlas/BrandMark';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const PUBLIC_NAV = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/about', label: 'About' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/safety', label: 'Safety' },
];

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-aubergine focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-aubergine/10 bg-ivory/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" aria-label="MINDELY AI Home">
            <BrandMark />
          </Link>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-terracotta-dark underline decoration-terracotta/60 underline-offset-4'
                      : 'text-ink-muted hover:text-aubergine'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link to="/dashboard">
                <Button size="sm">Open Workspace</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/auth?mode=signup">
                  <Button size="sm">Begin check-in</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden rounded-full p-2 text-aubergine hover:bg-ivory-warm"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-aubergine/10 bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? 'bg-lilac-soft text-aubergine' : 'text-ink-muted hover:bg-ivory-warm'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-2 border-t border-aubergine/10 flex flex-col gap-2">
              {user ? (
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Open Workspace</Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Sign in or Demo
                    </Button>
                  </Link>
                  <Link to="/auth?mode=signup" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">Begin check-in</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-aubergine/10 bg-aubergine text-ivory">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-4">
              <BrandMark variant="light" showTagline />
              <p className="text-sm leading-relaxed text-lilac/85 max-w-sm">
                A thoughtful, privacy-conscious space for women and girls to pause, name what they
                feel, and explore gentle next steps.
              </p>
              <div className="inline-flex items-start gap-2.5 rounded-xl bg-aubergine-light/60 px-3.5 py-2.5 text-xs text-ivory/90">
                <ShieldCheck className="h-4 w-4 shrink-0 text-sage mt-0.5" aria-hidden="true" />
                <span>
                  MINDELY AI is a non-clinical self-reflection tool. It does not diagnose, provide
                  therapy, or replace emergency or professional care.
                </span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-lilac/70">
                Explore
              </p>
              <ul className="space-y-2 text-sm text-ivory/85">
                <li>
                  <Link to="/" className="hover:text-white underline-offset-4 hover:underline">
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/how-it-works"
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    How it works
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white underline-offset-4 hover:underline">
                    About MINDELY AI
                  </Link>
                </li>
                <li>
                  <Link to="/auth" className="hover:text-white underline-offset-4 hover:underline">
                    Sign in / Demo mode
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-lilac/70">
                Trust & Care
              </p>
              <ul className="space-y-2 text-sm text-ivory/85">
                <li>
                  <Link to="/privacy" className="hover:text-white underline-offset-4 hover:underline">
                    Privacy & AI consent
                  </Link>
                </li>
                <li>
                  <Link to="/safety" className="hover:text-white underline-offset-4 hover:underline">
                    Safety & limitations
                  </Link>
                </li>
                <li>
                  <Link to="/support" className="hover:text-white underline-offset-4 hover:underline">
                    Finding human support
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-lilac/70">
            <p>© {new Date().getFullYear()} MINDELY AI · The Emotional Atlas.</p>
            <p>Built with human agency, explicit AI consent, and user-owned data.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
