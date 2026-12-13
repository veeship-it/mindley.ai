import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Compass,
  Feather,
  HeartHandshake,
  Home,
  Leaf,
  LogOut,
  Menu,
  Settings,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/atlas/BrandMark';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const APP_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/check-in', label: 'Emotional Check-in', icon: Compass },
  { to: '/reflection', label: 'Reflection Space', icon: Feather },
  { to: '/insights', label: 'Emotional Insights', icon: BarChart3 },
  { to: '/activities', label: 'Wellness Activities', icon: Leaf },
  { to: '/journal', label: 'My Journal', icon: BookOpen },
  { to: '/support', label: 'Support', icon: HeartHandshake },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC = () => {
  const { user, logout, firebaseReady } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-ivory text-ink flex flex-col">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-aubergine focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        Skip to workspace content
      </a>

      {user?.isDemo && (
        <div
          role="status"
          className="border-b border-terracotta/25 bg-lilac-soft px-4 py-2 text-xs sm:text-sm text-aubergine"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-terracotta shrink-0" aria-hidden="true" />
              <span>
                <strong>Local Demo Mode:</strong> Data stays in this browser only and is not synced
                to a cloud account.
                {!firebaseReady && ' (Firebase credentials are not configured in this environment.)'}
              </span>
            </p>
            <div className="flex items-center gap-3">
              <Link
                to="/auth"
                className="font-semibold text-aubergine underline underline-offset-2 hover:text-terracotta-dark"
              >
                {firebaseReady ? 'Switch to real account' : 'Auth info'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="font-medium text-ink-muted hover:text-aubergine"
              >
                Exit demo
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 mx-auto w-full max-w-7xl">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-aubergine/10 lg:bg-white/75 lg:px-4 lg:py-6">
          <Link to="/dashboard" className="px-2">
            <BrandMark size="sm" />
          </Link>

          <nav className="mt-8 flex-1 space-y-1" aria-label="Workspace navigation">
            {APP_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-aubergine text-ivory shadow-atlas-soft'
                        : 'text-ink-muted hover:bg-ivory-warm hover:text-aubergine'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-6 space-y-3 border-t border-aubergine/10 pt-5">
            <Link
              to="/privacy"
              className="flex items-center gap-2 rounded-xl bg-ivory-warm px-3 py-2.5 text-xs text-ink-muted hover:text-aubergine"
            >
              <Shield className="h-4 w-4 text-sage-dark shrink-0" aria-hidden="true" />
              <span>Privacy & AI controls</span>
            </Link>

            <div className="px-2">
              <p className="text-xs font-medium text-aubergine truncate">
                {user?.displayName}
              </p>
              <p className="text-[11px] text-ink-muted truncate">
                {user?.isDemo ? 'Local Demo Session' : user?.email}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{user?.isDemo ? 'Exit Demo' : 'Log out'}</span>
            </Button>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile & Tablet Header */}
          <header className="lg:hidden sticky top-0 z-30 border-b border-aubergine/10 bg-ivory/95 px-4 py-3 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <Link to="/dashboard">
                <BrandMark size="sm" />
              </Link>
              <div className="flex items-center gap-2">
                <Link to="/support">
                  <Button variant="sage" size="sm">
                    Support
                  </Button>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-label={mobileMenuOpen ? 'Close workspace menu' : 'Open workspace menu'}
                  aria-expanded={mobileMenuOpen}
                  className="rounded-full p-2 text-aubergine hover:bg-ivory-warm"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {mobileMenuOpen && (
              <nav
                className="mt-3 grid grid-cols-2 gap-2 border-t border-aubergine/10 pt-3"
                aria-label="Mobile workspace navigation"
              >
                {APP_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium ${
                          isActive
                            ? 'bg-aubergine text-ivory'
                            : 'bg-white text-ink-muted border border-aubergine/10'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-aubergine/15 bg-ivory-warm px-3 py-2.5 text-xs font-medium text-aubergine"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{user?.isDemo ? 'Exit Demo Mode' : 'Log out'}</span>
                </button>
              </nav>
            )}
          </header>

          <main id="app-main" className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
