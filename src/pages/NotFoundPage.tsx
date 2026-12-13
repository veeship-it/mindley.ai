import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center animate-fade-up">
      <Card className="p-8 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-pink">
          Off the Map
        </p>
        <h1 className="font-editorial text-3xl font-medium text-charcoal">
          We couldn’t find that page
        </h1>
        <p className="text-sm text-ink-muted">
          That route does not exist on MINDELY AI. Return to the homepage or your personal
          workspace.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/">
            <Button>Go Home</Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="outline">Dashboard</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
