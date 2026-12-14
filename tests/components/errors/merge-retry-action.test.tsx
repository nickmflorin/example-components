import type { FC, ReactNode } from 'react';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { mergeRetryAction } from '@/components/errors/merge-retry-action';
import { UserMessage } from '@/components/feedback/user-message/UserMessage';
import { UserMessageActions } from '@/components/feedback/user-message/UserMessageActions';

interface TestMergedMessageProps {
  readonly actions?: ReactNode;
  readonly retry: ReactNode;
}

const TestMergedMessage: FC<TestMergedMessageProps> = ({ actions, retry }) => (
  <UserMessage actions={mergeRetryAction(actions, retry)} title='Something failed' />
);

const RetryButton = <button type='button'>Retry</button>;

const ExportButton = <button type='button'>Export</button>;

describe('mergeRetryAction', () => {
  it('returns the caller actions untouched where there is no retry action', () => {
    expect(mergeRetryAction(ExportButton, null)).toBe(ExportButton);
  });

  it('places the retry action before the caller actions', () => {
    render(<TestMergedMessage actions={ExportButton} retry={RetryButton} />);
    expect(screen.getAllByRole('button').map(button => button.textContent)).toStrictEqual([
      'Retry',
      'Export',
    ]);
  });

  it('renders the retry action alone where the caller passed no actions', () => {
    render(<TestMergedMessage retry={RetryButton} />);
    expect(screen.getAllByRole('button').map(button => button.textContent)).toStrictEqual([
      'Retry',
    ]);
  });

  it("adds the retry action to the caller's UserMessageActions without nesting another", () => {
    render(
      <TestMergedMessage
        actions={
          <UserMessageActions data-testid='caller-actions'>{ExportButton}</UserMessageActions>
        }
        retry={RetryButton}
      />,
    );
    expect(
      within(screen.getByTestId('caller-actions'))
        .getAllByRole('button')
        .map(button => button.textContent),
    ).toStrictEqual(['Retry', 'Export']);
  });
});
