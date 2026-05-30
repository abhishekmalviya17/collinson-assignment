import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches render-time errors in its subtree and shows a fallback instead of
 * unmounting the whole app. Recovery resets the boundary to retry rendering.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // In a real app this would go to an error-reporting service.
    console.error('ErrorBoundary caught an error:', error, info);
  }

  private reset = () => this.setState({ hasError: false });

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <ErrorState
            title="This section crashed"
            message="An unexpected error occurred while rendering."
            onRetry={this.reset}
          />
        )
      );
    }
    return this.props.children;
  }
}
