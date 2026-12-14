import type { ErrorInfo, FC, ReactNode } from 'react';
import { Component, use, useCallback } from 'react';

import type {
  ErrorBoundaryErrorHandler,
  ErrorBoundaryFallbackProps,
  ErrorBoundaryReport,
} from './types';

import { LoggingContext } from '@/components/logging/context';
import { FallbackLogger } from '@/logger/fallback-logger';

const PresentedErrorMessage = 'An error boundary presented an error.';

const LoggingFailedMessage = 'The logger threw while an error boundary was logging an error.';

const resetKeysChanged = (
  previous: readonly unknown[] = [],
  next: readonly unknown[] = [],
): boolean =>
  previous.length !== next.length || previous.some((key, index) => !Object.is(key, next[index]));

interface ErrorBoundaryCoreClassProps {
  readonly children?: ReactNode;
  readonly onCaught: (error: unknown, info: ErrorInfo) => void;
  readonly renderFallback: (props: ErrorBoundaryFallbackProps) => ReactNode;
  readonly resetKeys?: readonly unknown[];
}

interface ErrorBoundaryCoreClassState {
  readonly caught: null | { readonly error: unknown };
}

class ErrorBoundaryCoreClass extends Component<
  ErrorBoundaryCoreClassProps,
  ErrorBoundaryCoreClassState
> {
  override state: ErrorBoundaryCoreClassState = { caught: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryCoreClassState {
    return { caught: { error } };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    this.props.onCaught(error, info);
  }

  override componentDidUpdate(
    previous: ErrorBoundaryCoreClassProps,
    previousState: ErrorBoundaryCoreClassState,
  ): void {
    if (
      previousState.caught !== null &&
      this.state.caught !== null &&
      resetKeysChanged(previous.resetKeys, this.props.resetKeys)
    ) {
      this.reset();
    }
  }

  override render(): ReactNode {
    if (this.state.caught === null) {
      return this.props.children;
    }
    return this.props.renderFallback({ error: this.state.caught.error, reset: this.reset });
  }

  private readonly reset = (): void => {
    this.setState({ caught: null });
  };
}

export interface ErrorBoundaryCoreProps {
  /**
   * The name the boundary is given, so a log line says which boundary presented the error.
   */
  readonly boundaryName?: string;
  readonly children?: ReactNode;
  /**
   * The handler called with each error the boundary catches, after the error has been logged.
   */
  readonly onError?: ErrorBoundaryErrorHandler;
  /**
   * The content the boundary renders in place of its children once it holds an error.
   */
  readonly renderFallback: (props: ErrorBoundaryFallbackProps) => ReactNode;
  /**
   * The values whose change clears a held error.
   */
  readonly resetKeys?: readonly unknown[];
}

export const ErrorBoundaryCore: FC<ErrorBoundaryCoreProps> = ({
  boundaryName,
  onError,
  ...props
}) => {
  const logger = use(LoggingContext);
  const log = useCallback(
    (error: unknown, info: ErrorInfo) => {
      const report: ErrorBoundaryReport = {
        boundaryName,
        componentStack: info.componentStack,
      };
      try {
        (logger ?? FallbackLogger).error(PresentedErrorMessage, { error, ...report });
      } catch (loggingError) {
        FallbackLogger.error(LoggingFailedMessage, { error, loggingError, ...report });
      }
      onError?.(error, report);
    },
    [boundaryName, logger, onError],
  );
  return <ErrorBoundaryCoreClass {...props} onCaught={log} />;
};
