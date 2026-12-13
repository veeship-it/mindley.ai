import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoadingSkeleton } from './components/ui/LoadingSkeleton';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppShell } from './layouts/AppShell';
import { ProtectedRoute } from './layouts/ProtectedRoute';
import { PublicLayout } from './layouts/PublicLayout';

const HomePage = lazy(() =>
  import('./pages/public/HomePage').then((m) => ({ default: m.HomePage })),
);
const AboutPage = lazy(() =>
  import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const HowItWorksPage = lazy(() =>
  import('./pages/public/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage })),
);
const PrivacyPage = lazy(() =>
  import('./pages/public/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const SafetyPage = lazy(() =>
  import('./pages/public/SafetyPage').then((m) => ({ default: m.SafetyPage })),
);
const AuthPage = lazy(() =>
  import('./pages/public/AuthPage').then((m) => ({ default: m.AuthPage })),
);

const DashboardPage = lazy(() =>
  import('./pages/app/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const CheckInPage = lazy(() =>
  import('./pages/app/CheckInPage').then((m) => ({ default: m.CheckInPage })),
);
const ReflectionSpacePage = lazy(() =>
  import('./pages/app/ReflectionSpacePage').then((m) => ({ default: m.ReflectionSpacePage })),
);
const InsightsPage = lazy(() =>
  import('./pages/app/InsightsPage').then((m) => ({ default: m.InsightsPage })),
);
const ActivitiesPage = lazy(() =>
  import('./pages/app/ActivitiesPage').then((m) => ({ default: m.ActivitiesPage })),
);
const JournalPage = lazy(() =>
  import('./pages/app/JournalPage').then((m) => ({ default: m.JournalPage })),
);
const SupportPage = lazy(() =>
  import('./pages/app/SupportPage').then((m) => ({ default: m.SupportPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/app/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const RouteFallback: React.FC = () => (
  <div className="mx-auto max-w-3xl px-4 py-16">
    <LoadingSkeleton lines={5} />
  </div>
);

const SupportRouteWrapper: React.FC = () => {
  const { user } = useAuth();
  if (user) {
    return <AppShell />;
  }
  return <PublicLayout />;
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/safety" element={<SafetyPage />} />
                <Route path="/auth" element={<AuthPage />} />
              </Route>

              {/* Support is always accessible whether signed in or browsing publicly */}
              <Route element={<SupportRouteWrapper />}>
                <Route path="/support" element={<SupportPage />} />
              </Route>

              {/* Protected Application Routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppShell />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/check-in" element={<CheckInPage />} />
                <Route path="/reflection" element={<ReflectionSpacePage />} />
                <Route path="/insights" element={<InsightsPage />} />
                <Route path="/activities" element={<ActivitiesPage />} />
                <Route path="/journal" element={<JournalPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>

              <Route element={<PublicLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
