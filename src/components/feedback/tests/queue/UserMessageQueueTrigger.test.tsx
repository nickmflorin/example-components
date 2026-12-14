import type { FC, ReactNode } from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { UserMessageQueueLabels, UserMessageQueueTriggerVariant } from '../../queue/types';
import type { QueuedUserMessage } from '../../queue/user-message-store';

import { useUserMessageQueue } from '../../hooks';
import { UserMessageQueueTriggerVariants } from '../../queue/constants';
import { UserMessageQueueProvider } from '../../queue/UserMessageQueueProvider';
import { UserMessageQueueTrigger } from '../../queue/UserMessageQueueTrigger';
import { UserMessage } from '../../user-message/UserMessage';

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

const CalendarTitle = 'Calendar sync is paused';

const CalendarPaused: QueuedUserMessage = {
  queue: 'app',
  queueKey: 'calendar-paused',
  status: 'error',
  title: CalendarTitle,
};

interface TestQueueProps {
  readonly children?: ReactNode;
  readonly isShownWhenEmpty?: boolean;
  readonly maxCount?: number;
  readonly variant?: UserMessageQueueTriggerVariant;
}

const TestQueue: FC<TestQueueProps> = ({ children, variant = 'pill', ...props }) => (
  <UserMessageQueueProvider fallbackQueue='app'>
    <UserMessageQueueTrigger {...props} labels={Labels} queue='app' variant={variant} />
    {children}
  </UserMessageQueueProvider>
);

const RosterOutage: FC = () => (
  <UserMessage queue='app' queueKey='roster-unavailable' status='warning' title={RosterTitle}>
    Team markers are hidden until it loads.
  </UserMessage>
);

const LastingMessage: FC<{ readonly isRaised: boolean }> = ({ isRaised }) => (
  <UserMessage
    isRaised={isRaised}
    queue='app'
    queueKey='calendar-paused'
    queueLifetime='until-resolved'
    title={CalendarTitle}
  />
);

const DispatchButton: FC<{ readonly message: QueuedUserMessage }> = ({ message }) => {
  const { dispatch } = useUserMessageQueue();
  return (
    <button onClick={() => dispatch(message)} type='button'>
      Dispatch
    </button>
  );
};

const openList = (): HTMLElement => {
  fireEvent.click(screen.getByRole('button', { name: /issues, most severe/ }));
  return screen.getByRole('region', { name: 'Issues' });
};

describe('UserMessageQueueTrigger', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders no control and announces nothing while its queue is empty', () => {
    render(<TestQueue />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('lists a message rendered with a queue, and draws none of it where it was written', () => {
    render(
      <TestQueue>
        <RosterOutage />
      </TestQueue>,
    );
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(`1 issues. ${RosterTitle}`);
    expect(screen.getByRole('button', { name: '1 issues, most severe warning' })).toHaveTextContent(
      '1 issues',
    );
  });

  it('opens the list with each message, its age and its own dismiss', () => {
    render(
      <TestQueue>
        <RosterOutage />
      </TestQueue>,
    );
    const list = openList();
    const message = within(list).getByRole('group', { name: RosterTitle });
    expect(message).toHaveTextContent('Team markers are hidden until it loads.');
    expect(message).toHaveTextContent('0 min ago');
    fireEvent.click(within(message).getByRole('button', { name: 'Dismiss issue' }));
    expect(within(list).queryByRole('group', { name: RosterTitle })).not.toBeInTheDocument();
  });

  it('dismisses every message the queue lists', () => {
    render(
      <TestQueue>
        <RosterOutage />
        <DispatchButton message={CalendarPaused} />
      </TestQueue>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dispatch' }));
    const list = openList();
    fireEvent.click(within(list).getByRole('button', { name: 'Dismiss all' }));
    expect(within(list).queryAllByRole('group')).toHaveLength(0);
  });

  it.each<[string, string]>([
    ['dismissing the last message', 'Dismiss issue'],
    ['dismissing every message', 'Dismiss all'],
  ])('holds the list open on its empty state after %s, focused on its close', (_label, name) => {
    render(
      <TestQueue>
        <RosterOutage />
      </TestQueue>,
    );
    const list = openList();
    const control = within(list).getByRole('button', { name });
    control.focus();
    fireEvent.click(control);
    expect(within(list).getByRole('button', { name: 'Close issues' })).toHaveFocus();
    expect(list).toHaveTextContent('Nothing needs your attention right now.');
  });

  it('keeps focus inside the list when its last message is withdrawn', () => {
    const { rerender } = render(
      <TestQueue>
        <RosterOutage />
      </TestQueue>,
    );
    const close = within(openList()).getByRole('button', { name: 'Close issues' });
    close.focus();
    rerender(<TestQueue />);
    expect(close).toHaveFocus();
  });

  it('removes the emptied trigger once the list closes, and keeps it closed for the next', () => {
    render(
      <TestQueue>
        <RosterOutage />
        <DispatchButton message={CalendarPaused} />
      </TestQueue>,
    );
    const list = openList();
    const message = within(list).getByRole('group', { name: RosterTitle });
    fireEvent.click(within(message).getByRole('button', { name: 'Dismiss issue' }));
    fireEvent.click(within(list).getByRole('button', { name: 'Close issues' }));
    expect(screen.queryByRole('button', { name: /issues, most severe/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dispatch' }));
    expect(screen.getByRole('button', { name: '1 issues, most severe error' })).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Issues' })).not.toBeInTheDocument();
  });

  it('closes the list from its close button and keeps the messages', () => {
    render(
      <TestQueue>
        <RosterOutage />
      </TestQueue>,
    );
    fireEvent.click(within(openList()).getByRole('button', { name: 'Close issues' }));
    expect(screen.queryByRole('region', { name: 'Issues' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 issues, most severe warning' })).toBeVisible();
  });

  it('takes its glyph and its name from the most severe message and announces the newest', () => {
    render(
      <TestQueue>
        <RosterOutage />
        <DispatchButton message={CalendarPaused} />
      </TestQueue>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dispatch' }));
    expect(screen.getByRole('button', { name: '2 issues, most severe error' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(`2 issues. ${CalendarTitle}`);
  });

  it('withdraws a message when the component rendering it unmounts', () => {
    const { rerender } = render(
      <TestQueue>
        <RosterOutage />
      </TestQueue>,
    );
    rerender(<TestQueue />);
    expect(screen.queryByRole('button', { name: /issues, most severe/ })).not.toBeInTheDocument();
  });

  it('keeps listing a message raised until resolved after its component unmounts', () => {
    const { rerender } = render(
      <TestQueue>
        <UserMessage
          queue='app'
          queueKey='calendar-paused'
          queueLifetime='until-resolved'
          title={CalendarTitle}
        />
      </TestQueue>,
    );
    rerender(<TestQueue />);
    expect(within(openList()).getByRole('group', { name: CalendarTitle })).toBeInTheDocument();
  });

  it('stops listing a message raised until resolved once it is lowered on its page', () => {
    const { rerender } = render(
      <TestQueue>
        <LastingMessage isRaised />
      </TestQueue>,
    );
    rerender(
      <TestQueue>
        <LastingMessage isRaised={false} />
      </TestQueue>,
    );
    expect(screen.queryByRole('button', { name: /issues, most severe/ })).not.toBeInTheDocument();
  });

  it('stays present with nothing to list when asked to, naming the empty queue', () => {
    render(<TestQueue isShownWhenEmpty />);
    const trigger = screen.getByRole('button', { name: 'No issues, most severe none' });
    expect(trigger).toHaveTextContent('No issues');
  });

  it('caps the count it shows at its limit, and names itself by the count it shows', () => {
    render(
      <TestQueue maxCount={1}>
        <RosterOutage />
        <DispatchButton message={CalendarPaused} />
      </TestQueue>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dispatch' }));
    expect(screen.getByRole('button', { name: '1+ issues, most severe error' })).toHaveTextContent(
      '1+ issues',
    );
  });

  it('lists a message whose own queue has no trigger in the fallback queue', () => {
    render(
      <TestQueue>
        <UserMessage queue='items-catalog' queueKey='photos' title='Some photos did not load' />
      </TestQueue>,
    );
    expect(screen.getByRole('button', { name: '1 issues, most severe none' })).toBeVisible();
  });

  it('keeps its open list mounted when another message arrives', () => {
    render(
      <TestQueue>
        <RosterOutage />
        <DispatchButton message={CalendarPaused} />
      </TestQueue>,
    );
    const list = openList();
    fireEvent.click(screen.getByRole('button', { name: 'Dispatch' }));
    expect(screen.getByRole('region', { name: 'Issues' })).toBe(list);
    expect(within(list).getByRole('group', { name: CalendarTitle })).toBeInTheDocument();
  });

  it('keeps its open list mounted when the only message it lists is raised again', () => {
    const { rerender } = render(
      <TestQueue>
        <RosterOutage key={1} />
      </TestQueue>,
    );
    const list = openList();
    rerender(
      <TestQueue>
        <RosterOutage key={2} />
      </TestQueue>,
    );
    expect(screen.getByRole('region', { name: 'Issues' })).toBe(list);
  });

  it('renders the live region once, beside a single trigger', () => {
    render(
      <TestQueue>
        <RosterOutage />
      </TestQueue>,
    );
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: '1 issues, most severe warning' })).toHaveLength(
      1,
    );
  });

  it.each(UserMessageQueueTriggerVariants)('draws the count in the %s variant', variant => {
    render(
      <TestQueue variant={variant}>
        <RosterOutage />
      </TestQueue>,
    );
    expect(screen.getByRole('button', { name: '1 issues, most severe warning' })).toHaveTextContent(
      '1',
    );
  });
});
