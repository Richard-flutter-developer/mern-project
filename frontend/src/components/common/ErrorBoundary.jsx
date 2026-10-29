import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { Button } from './Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary caught error]:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback({ error: this.state.error, reset: this.handleReset });
      }

      return (
        <div className="min-h-[320px] bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center border border-slate-800 shadow-xl my-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4 text-amber-400">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">
            {this.props.title || 'Component Display Error'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mb-3 leading-relaxed">
            {this.props.message ||
              'A rendering issue occurred in this section. Your workspace and data are completely safe.'}
          </p>
          {this.state.error && (
            <div className="max-w-xl p-3 mb-4 rounded-xl bg-black/60 border border-rose-500/30 text-rose-300 text-xs font-mono text-left overflow-x-auto whitespace-pre-wrap">
              {this.state.error.message || String(this.state.error)}
            </div>
          )}
          <div className="flex items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              icon={RotateCcw}
              onClick={this.handleReset}
            >
              Reload Visualizer
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={Home}
              onClick={() => window.location.reload()}
            >
              Refresh Workspace
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
