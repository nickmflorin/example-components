import type { FC } from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { UserMessageQueueLabels } from '../../../../src/components/feedback/queue/types';
import type { Logger } from '../../../../src/logger/types';

import { UserMessageQueueDrawerTrigger } from '../../../../src/components/feedback/queue/UserMessageQueueDrawerTrigger';
import { UserMessageQueueProvider } from '../../../../src/components/feedback/queue/UserMessageQueueProvider';
import { UserMessage } from '../../../../src/components/feedback/user-message/UserMessage';
import { LoggingProvider } from '../../../../src/components/logging/LoggingProvider';

vi.mock('../../../../src/components/feedback/queue/UserMessageQueueDrawer', () => {
  throw new Error('The drawer chunk failed to load.');
});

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

const ErrorLogger: Logger = { debug: vi.fn(), error: vi.fn(), info: vi.fn(), warn: vi.fn() };

const TestQueue: FC = () => (
  <LoggingProvider logger={ErrorLogger}>
    <UserMessageQueueProvider fallbackQueue='app'>
      <UserMessage queue='app' queueKey='roster-unavailable' status='warning' title='Roster' />
      <UserMessageQueueDrawerTrigger labels={Labels} queue='app' variant='pill' />
    </UserMessageQueueProvider>
  </LoggingProvider>
);

describe('UserMessageQueueDrawerTrigger when the drawer fails to load', () => {
  it('leaves no dialog open and keeps the control', async () => {
    expect.hasAssertions();
    render(<TestQueue />);
    fireEvent.click(screen.getByRole('button', { name: '1 issues, most severe warning' }));
    await waitFor(() => expect(ErrorLogger.error).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 issues, most severe warning' })).toBeVisible();
  });

  it('swallows a failed preload on focus and keeps the control', async () => {
    expect.hasAssertions();
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    render(<TestQueue />);
    const control = screen.getByRole('button', { name: '1 issues, most severe warning' });
    fireEvent.focus(control);
    await new Promise(resolve => {
      setTimeout(resolve, 50);
    });
    process.off('unhandledRejection', unhandled);
    expect({
      isConnected: control.isConnected,
      unhandled: unhandled.mock.calls.length,
    }).toStrictEqual({
      isConnected: true,
      unhandled: 0,
    });
  });
});
