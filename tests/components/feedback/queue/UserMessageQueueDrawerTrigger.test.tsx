import type { FC } from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { UserMessageQueueLabels } from '../../../../src/components/feedback/queue/types';

import { UserMessageQueueDrawerTrigger } from '../../../../src/components/feedback/queue/UserMessageQueueDrawerTrigger';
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

interface TestQueueProps {
  readonly hasMessage?: boolean;
  readonly isShownWhenEmpty?: boolean;
  readonly onClick?: () => void;
  readonly onFocus?: () => void;
  readonly onPointerEnter?: () => void;
}

const TestQueue: FC<TestQueueProps> = ({ hasMessage = true, ...props }) => (
  <UserMessageQueueProvider fallbackQueue='app'>
    {hasMessage ? (
      <UserMessage queue='app' queueKey='roster-unavailable' status='warning' title={RosterTitle} />
    ) : null}
    <UserMessageQueueDrawerTrigger {...props} labels={Labels} queue='app' variant='pill' />
  </UserMessageQueueProvider>
);

describe('UserMessageQueueDrawerTrigger', () => {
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

  it.each<[string, (element: Element) => boolean, { focus: number; pointer: number }]>([
    ['focus', element => fireEvent.focus(element), { focus: 1, pointer: 0 }],
    ['pointer enter', element => fireEvent.pointerEnter(element), { focus: 0, pointer: 1 }],
  ])('runs the caller handler on %s', (_label, fire, expected) => {
    const onFocus = vi.fn();
    const onPointerEnter = vi.fn();
    render(<TestQueue onFocus={onFocus} onPointerEnter={onPointerEnter} />);
    fire(screen.getByRole('button', { name: '1 issues, most severe warning' }));
    expect({
      focus: onFocus.mock.calls.length,
      pointer: onPointerEnter.mock.calls.length,
    }).toStrictEqual(expected);
  });

  it('opens the list in a dialog named by the heading on click', async () => {
    expect.hasAssertions();
    render(<TestQueue />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '1 issues, most severe warning' }));
    const drawer = await screen.findByRole('dialog', { name: 'Issues' });
    expect(drawer).toBeVisible();
    expect(within(drawer).getByRole('group', { name: RosterTitle })).toBeInTheDocument();
  });

  it('closes the dialog from the list close button and keeps the messages', async () => {
    expect.hasAssertions();
    render(<TestQueue />);
    fireEvent.click(screen.getByRole('button', { name: '1 issues, most severe warning' }));
    const drawer = await screen.findByRole('dialog', { name: 'Issues' });
    fireEvent.click(within(drawer).getByRole('button', { name: 'Close issues' }));
    expect(screen.queryByRole('dialog', { name: 'Issues' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 issues, most severe warning' })).toBeVisible();
  });

  it('renders no control while its queue is empty', () => {
    render(<TestQueue hasMessage={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('stays present over an empty queue when asked to, naming it as empty', () => {
    render(<TestQueue hasMessage={false} isShownWhenEmpty />);
    expect(screen.getByRole('button', { name: 'No issues, most severe none' })).toBeVisible();
  });

  it('runs the onClick the caller passed and still opens the dialog', async () => {
    expect.hasAssertions();
    const onClick = vi.fn();
    render(<TestQueue onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: '1 issues, most severe warning' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('dialog', { name: 'Issues' })).toBeVisible();
  });
});
