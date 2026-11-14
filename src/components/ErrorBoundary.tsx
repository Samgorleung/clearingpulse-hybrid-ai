import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage:
        error instanceof Error ? error.message : 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('[ClearingPulse ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-rose-500/40 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-400">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <h2 className="text-sm font-bold tracking-tight">
                ClearingPulse Safe Recovery Mode
              </h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              A malformed payload or model response triggered a render guard. Your
              session state is protected.
            </p>
            {this.state.errorMessage && (
              <pre className="rounded border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-rose-300 overflow-x-auto whitespace-pre-wrap">
                {this.state.errorMessage}
              </pre>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="flex items-center justify-center gap-2 w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Workstation View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
