import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { UserMessageQueueLabels } from '../../../../src/components/feedback/queue/types';

import { UserMessageQueueAnnouncer } from '../../../../src/components/feedback/queue/UserMessageQueueAnnouncer';
import { UserMessageQueueProvider } from '../../../../src/components/feedback/queue/UserMessageQueueProvider';
import { UserMessage } from '../../../../src/components/feedback/user-message/UserMessage';

const Labels: UserMessageQueueLabels = {
  close: 'Close issues',
  count: count => `${count} issues`,
  countNone: 'No issues',
  countOver: limit => `${limit}+ issues`,
  dismiss: 'Dismiss issue',
  dismissAll: 'Dismiss all',
  emptyDescription: 'Nothing needs your attention right now.',
  emptyTitle: 'No issues',
  heading: 'Issues',
  raisedAgo: elapsed => `${Math.floor(elapsed.as('minutes'))} min ago`,
  trigger: (countLabel, status) => `${countLabel}, most severe ${status ?? 'none'}`,
};

const RosterTitle = "We couldn't load your team";

const TestQueue: FC<{ readonly hasMessage: boolean }> = ({ hasMessage }) => (
  <UserMessageQueueProvider fallbackQueue='app'>
    {hasMessage ? (
      <UserMessage queue='app' queueKey='roster-unavailable' status='warning' title={RosterTitle} />
    ) : null}
    <UserMessageQueueAnnouncer labels={Labels} queue='app' />
  </UserMessageQueueProvider>
);

describe('UserMessageQueueAnnouncer', () => {
  it('announces the count and the newest message title in a polite live region', () => {
    render(<TestQueue hasMessage />);
    const region = screen.getByRole('status');
    expect(region).toHaveTextContent(`1 issues. ${RosterTitle}`);
    expect(region).toHaveAttribute('aria-live', 'polite');
  });

  it('announces nothing while its queue is empty', () => {
    render(<TestQueue hasMessage={false} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('registers no trigger of its own', () => {
    render(<TestQueue hasMessage />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
