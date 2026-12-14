import type { FC } from 'react';

import type { ErrorBoundaryCopyProps, ErrorBoundaryRetryOfferProps } from './types';

import type { UserMessageProps } from '@/components/feedback/user-message/UserMessage';
import { UserMessage } from '@/components/feedback/user-message/UserMessage';
import { UserMessageActionButton } from '@/components/feedback/user-message/UserMessageActionButton';

import { mergeRetryAction } from './merge-retry-action';

export interface ErrorBoundaryMessageSurfaceProps extends Omit<
  UserMessageProps,
  'children' | 'occurrence' | 'title'
> {
  /**
   * The error the message presents, which is never printed.
   */
  readonly error: unknown;
  /**
   * Whether the retry action shows as pending, for a retry that revalidates.
   */
  readonly isRetrying?: boolean;
  /**
   * The handler the retry action invokes.
   */
  readonly onRetry: () => void;
}

export type ErrorBoundaryMessageProps = ErrorBoundaryCopyProps &
  ErrorBoundaryMessageSurfaceProps &
  ErrorBoundaryRetryOfferProps;

export const ErrorBoundaryMessage: FC<ErrorBoundaryMessageProps> = ({
  actions,
  description,
  error,
  isRetryable = true,
  isRetrying = false,
  onRetry,
  retryLabel,
  ...props
}) => (
  <UserMessage
    status='error'
    {...props}
    actions={mergeRetryAction(
      actions,
      isRetryable ? (
        <UserMessageActionButton isLoading={isRetrying} onClick={onRetry}>
          {retryLabel}
        </UserMessageActionButton>
      ) : null,
    )}
    occurrence={error}
  >
    {description}
  </UserMessage>
);
