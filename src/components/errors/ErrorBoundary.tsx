import type { FC, ReactNode } from 'react';

import type { ErrorBoundaryCoreProps } from './ErrorBoundaryCore';
import type { ErrorBoundaryMessageSurfaceProps } from './ErrorBoundaryMessage';
import type { ErrorBoundaryCopyProps, ErrorBoundaryRetryOfferProps } from './types';

import { ErrorBoundaryCore } from './ErrorBoundaryCore';
import { ErrorBoundaryMessage } from './ErrorBoundaryMessage';

interface ErrorBoundaryOwnProps
  extends
    Omit<ErrorBoundaryMessageSurfaceProps, 'error' | 'isRetrying' | 'onError' | 'onRetry'>,
    Pick<ErrorBoundaryCoreProps, 'boundaryName' | 'onError' | 'resetKeys'> {
  /**
   * The subtree the boundary guards.
   */
  readonly children?: ReactNode;
  /**
   * The content that replaces the `ErrorBoundaryMessage` fallback whole.
   */
  readonly renderFallback?: ErrorBoundaryCoreProps['renderFallback'];
}

export type ErrorBoundaryProps = ErrorBoundaryCopyProps &
  ErrorBoundaryOwnProps &
  ErrorBoundaryRetryOfferProps;

export const ErrorBoundary: FC<ErrorBoundaryProps> = ({
  boundaryName,
  children,
  onError,
  renderFallback,
  resetKeys,
  ...props
}) => (
  <ErrorBoundaryCore
    boundaryName={boundaryName}
    onError={onError}
    renderFallback={
      renderFallback ??
      (({ error, reset }) => <ErrorBoundaryMessage {...props} error={error} onRetry={reset} />)
    }
    resetKeys={resetKeys}
  >
    {children}
  </ErrorBoundaryCore>
);
