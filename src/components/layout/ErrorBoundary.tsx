import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '../ui/Button';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('JobNest UI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            An unexpected error occurred while rendering this page.
          </p>
          <Button className="mt-5" onClick={() => window.location.assign('/')}>
            Back to Home
          </Button>
        </main>
      );
    }
    return this.props.children;
  }
}
