"use client";
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Alert, AlertTitle, AlertDescription } from './alert';
import { Button } from './button';
import { logger } from '../../utils/logger';
import { useLabels } from '../../lib/labels';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  /** Default-copy overrides, winning over the `BaselineLabelsProvider` preset. */
  title?: ReactNode;
  description?: ReactNode;
  retryLabel?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/** The default fallback. A function component, because only a hook sees the full label resolution. */
function ErrorFallback({
  error,
  title,
  description,
  retryLabel,
  onRetry,
}: Pick<ErrorBoundaryProps, 'title' | 'description' | 'retryLabel'> & { error: Error | null; onRetry: () => void }) {
  const L = useLabels();
  return (
    <Alert variant="destructive" className="my-4">
      <AlertTitle>{title ?? L.errorTitle}</AlertTitle>
      <AlertDescription className="space-y-4">
        <p>{description ?? (error?.message || L.errorUnexpected)}</p>
        <Button onClick={onRetry} variant="outline">
          {retryLabel ?? L.retry}
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    logger.error('UI Component Error:', error);
    logger.error('Component Stack:', errorInfo.componentStack);
  }

  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null
    });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorFallback
          error={this.state.error}
          title={this.props.title}
          description={this.props.description}
          retryLabel={this.props.retryLabel}
          onRetry={this.resetError}
        />
      );
    }

    return this.props.children;
  }
}
