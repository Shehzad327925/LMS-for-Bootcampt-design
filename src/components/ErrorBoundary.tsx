import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error in ErrorBoundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFA] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-lg text-center space-y-5">
            <div className="h-14 w-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="h-7 w-7" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-xl font-medium text-[#0A0A0A] tracking-tight">Something went wrong</h2>
              <p className="text-sm text-[#828283] mt-2">
                An unexpected error occurred while loading this view. You can reload or return to the dashboard.
              </p>
              {this.state.error?.message && (
                <div className="mt-3 p-3 bg-red-50/50 border border-red-100 rounded-lg text-xs font-mono text-red-700 text-left overflow-auto max-h-28">
                  {this.state.error.message}
                </div>
              )}
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <Button
                onClick={() => this.setState({ hasError: false, error: null })}
                variant="outline"
                className="border-[#E2E8F0]"
              >
                Try Again
              </Button>
              <Button onClick={this.handleReset} className="bg-[#294683] hover:bg-[#1E3360] text-white">
                <RotateCcw className="mr-2 h-4 w-4" /> Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
