import type { FC } from 'react';

import { act, render, screen, within } from '@testing-library/react';
import { DateTime, Settings } from 'luxon';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { UserMessageQueueLabels } from '../../queue/types';
import type { UserMessageQueueEntry } from '../../queue/user-message-store';

import { UserMessageQueueList } from '../../queue/UserMessageQueueList';
import { UserMessageQueueProvider } from '../../queue/UserMessageQueueProvider';

const RaisedAt = DateTime.fromISO('2026-09-24T19:30:00Z', { zone: 'utc' });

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
  trigger: countLabel => countLabel,
};

const RosterEntry: UserMessageQueueEntry = {
  content: { status: 'warning', title: "We couldn't load your team" },
  isDismissed: false,
  isLasting: false,
  key: 'roster-unavailable',
  occurrence: 1,
  queues: ['app'],
  raisedAt: RaisedAt,
  registrations: 1,
};

const TestUserMessageQueueList: FC = () => (
  <UserMessageQueueProvider fallbackQueue='app'>
    <UserMessageQueueList entries={[RosterEntry]} labels={Labels} onClose={vi.fn()} queue='app' />
  </UserMessageQueueProvider>
);

describe('UserMessageQueueList', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Settings.now = () => RaisedAt.toMillis();
  });

  afterEach(() => {
    vi.useRealTimers();
    Settings.now = () => Date.now();
  });

  it('heads the list with its count and puts a dismiss-all button across its foot', () => {
    render(<TestUserMessageQueueList />);
    const list = screen.getByRole('region', { name: 'Issues' });
    expect(within(list).getByText('1')).toBeInTheDocument();
    expect(within(list).getByRole('button', { name: 'Dismiss all' })).toHaveClass('w-full');
  });

  it('shows an empty message in place of the list and its dismiss-all button', () => {
    render(
      <UserMessageQueueProvider fallbackQueue='app'>
        <UserMessageQueueList entries={[]} labels={Labels} onClose={vi.fn()} queue='app' />
      </UserMessageQueueProvider>,
    );
    expect(screen.getByText('No issues')).toHaveClass('text-empty-title');
    expect(screen.getByText('Nothing needs your attention right now.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Dismiss all' })).not.toBeInTheDocument();
  });

  it("names a message's scope and age above its title", () => {
    render(
      <UserMessageQueueProvider fallbackQueue='app'>
        <UserMessageQueueList
          entries={[{ ...RosterEntry, content: { ...RosterEntry.content, scope: 'Items' } }]}
          labels={Labels}
          onClose={vi.fn()}
          queue='app'
        />
      </UserMessageQueueProvider>,
    );
    const scope = screen.getByText('Items');
    expect(scope).toHaveClass('uppercase');
    expect(scope.compareDocumentPosition(screen.getByText("We couldn't load your team"))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(screen.getByText('0 min ago', { exact: false })).toHaveTextContent(
      'Items · 0 min ago',
    );
  });

  it('re-measures each message age while it stays open', () => {
    render(<TestUserMessageQueueList />);
    expect(screen.getByText('0 min ago')).toBeInTheDocument();
    Settings.now = () => RaisedAt.plus({ minutes: 5 }).toMillis();
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByText('5 min ago')).toBeInTheDocument();
  });

  it('measures a message raised after the list last measured as raised just now', () => {
    render(
      <UserMessageQueueProvider fallbackQueue='app'>
        <UserMessageQueueList
          entries={[{ ...RosterEntry, raisedAt: RaisedAt.plus({ minutes: 2 }) }]}
          labels={Labels}
          onClose={vi.fn()}
          queue='app'
        />
      </UserMessageQueueProvider>,
    );
    expect(screen.getByText('0 min ago')).toBeInTheDocument();
  });
});
