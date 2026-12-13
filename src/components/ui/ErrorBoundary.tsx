import React from 'react';
import { Button } from './Button';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error): void {
    // Intentionally avoid logging user content or detailed runtime state in production console.
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
          <div className="max-w-md w-full rounded-atlas border border-aubergine/15 bg-white p-8 text-center shadow-atlas">
            <h1 className="font-editorial text-2xl text-aubergine">
              Something paused unexpectedly
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              MINDELY AI encountered an unexpected view error. Your saved records remain untouched.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => window.location.assign('/')}>Return home</Button>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Reload page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
