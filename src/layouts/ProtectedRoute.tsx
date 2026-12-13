import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-atlas border border-aubergine/10 bg-white p-8 shadow-atlas-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ink-muted mb-4">
            Preparing your Emotional Atlas
          </p>
          <LoadingSkeleton lines={4} />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
};
