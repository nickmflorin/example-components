import type { ReactNode } from 'react';

export interface ErrorBoundaryReport {
  readonly boundaryName?: string;
  /**
   * The React component stack at the point the error was caught.
   */
  readonly componentStack?: null | string;
}

export type ErrorBoundaryErrorHandler = (error: unknown, report: ErrorBoundaryReport) => void;

export interface ErrorBoundaryFallbackProps {
  readonly error: unknown;
  /**
   * The handler that clears the held error so the boundary renders its children again.
   */
  readonly reset: () => void;
}

/**
 * Defines the copy an error message carries, which is a title, a description or both.
 *
 * A message with neither renders nothing, so the type refuses the call that would leave a boundary
 * swapping its subtree for a blank region.
 */
export type ErrorBoundaryCopyProps =
  | {
      readonly description: NonNullable<ReactNode>;
      readonly title?: never;
    }
  | {
      readonly description?: ReactNode;
      readonly title: NonNullable<ReactNode>;
    };

/**
 * Defines whether an error message offers a retry action, and the label it carries when it does.
 *
 * A retry button with no label has no accessible name, so the label is required wherever the retry
 * is offered and the copy is the consumer's rather than a default written here.
 */
export type ErrorBoundaryRetryOfferProps =
  | {
      readonly isRetryable: false;
      readonly retryLabel?: ReactNode;
    }
  | {
      readonly isRetryable?: true;
      readonly retryLabel: NonNullable<ReactNode>;
    };
