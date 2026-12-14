import type { FC, ReactNode } from 'react';
import { use } from 'react';

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { QueuedUserMessageOptions } from '../../queue/hooks/use-queued-user-message';
import type { UserMessageQueueLifetime } from '../../queue/types';
import type { QueuedUserMessage } from '../../queue/user-message-store';

import { UserMessageQueueContext } from '../../queue/context';
import { useQueuedUserMessage } from '../../queue/hooks';
import { UserMessageQueueProvider } from '../../queue/UserMessageQueueProvider';

const RosterOutage: QueuedUserMessage = {
  queue: 'app',
  queueKey: 'roster-unavailable',
  status: 'warning',
  title: "We couldn't load your team",
};

const Wrapper: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <UserMessageQueueProvider fallbackQueue='app'>{children}</UserMessageQueueProvider>
);

const useQueuedMessageStore = (message: null | QueuedUserMessage) => {
  useQueuedUserMessage(message);
  return use(UserMessageQueueContext);
};

const useRosterOutageStore = (options: QueuedUserMessageOptions) => {
  useQueuedUserMessage(RosterOutage, options);
  return use(UserMessageQueueContext);
};

describe('useQueuedUserMessage', () => {
  it('registers the message while the component is mounted and withdraws it on unmount', () => {
    const { result, unmount } = renderHook(useQueuedMessageStore, {
      initialProps: RosterOutage,
      wrapper: Wrapper,
    });
    const store = result.current;
    expect(store?.getSnapshot().entries.get('roster-unavailable')?.registrations).toBe(1);
    unmount();
    expect(store?.getSnapshot().entries.size).toBe(0);
  });

  it('leaves a message raised until resolved standing once the component unmounts', () => {
    const { result, unmount } = renderHook(useRosterOutageStore, {
      initialProps: { lifetime: 'until-resolved' },
      wrapper: Wrapper,
    });
    const store = result.current;
    unmount();
    expect(store?.getSnapshot().entries.get('roster-unavailable')?.registrations).toBe(0);
  });

  it.each<[string, UserMessageQueueLifetime]>([
    ['resolves a message raised until resolved', 'until-resolved'],
    ['withdraws a message raised while mounted', 'mounted'],
  ])('%s when it is lowered while the component stays mounted', (_label, lifetime) => {
    const { rerender, result } = renderHook(useRosterOutageStore, {
      initialProps: { isRaised: true, lifetime },
      wrapper: Wrapper,
    });
    rerender({ isRaised: false, lifetime });
    expect(result.current?.getSnapshot().entries.has('roster-unavailable')).toBe(false);
  });

  it('registers nothing for a message that is not raised, and begins it once raised', () => {
    const { rerender, result } = renderHook(useRosterOutageStore, {
      initialProps: { isRaised: false },
      wrapper: Wrapper,
    });
    expect(result.current?.getSnapshot().entries.size).toBe(0);
    rerender({ isRaised: true });
    expect(result.current?.getSnapshot().entries.get('roster-unavailable')?.occurrence).toBe(1);
  });

  it('writes new content onto the standing entry without beginning an occurrence', () => {
    const { rerender, result } = renderHook(useQueuedMessageStore, {
      initialProps: RosterOutage,
      wrapper: Wrapper,
    });
    rerender({ ...RosterOutage, title: 'Your team is still loading' });
    const entry = result.current?.getSnapshot().entries.get('roster-unavailable');
    expect(entry?.content.title).toBe('Your team is still loading');
    expect(entry?.occurrence).toBe(1);
  });

  it('lists a dismissed message again as a new occurrence when its occurrence changes', () => {
    const { rerender, result } = renderHook(useRosterOutageStore, {
      initialProps: { occurrence: 'first-refusal' },
      wrapper: Wrapper,
    });
    act(() => result.current?.dismiss('roster-unavailable'));
    rerender({ occurrence: 'second-refusal' });
    expect(result.current?.getSnapshot().entries.get('roster-unavailable')).toStrictEqual(
      expect.objectContaining({ isDismissed: false, occurrence: 2 }),
    );
  });

  it('withdraws a mounted message on unmount after its occurrence changed', () => {
    const { rerender, result, unmount } = renderHook(useRosterOutageStore, {
      initialProps: { occurrence: 'first-refusal' },
      wrapper: Wrapper,
    });
    rerender({ occurrence: 'second-refusal' });
    const store = result.current;
    unmount();
    expect(store?.getSnapshot().entries.size).toBe(0);
  });

  it('begins no occurrence when its occurrence changes while it is lowered', () => {
    const { rerender, result } = renderHook(useRosterOutageStore, {
      initialProps: { isRaised: false, occurrence: 'first-refusal' },
      wrapper: Wrapper,
    });
    rerender({ isRaised: false, occurrence: 'second-refusal' });
    expect(result.current?.getSnapshot().entries.size).toBe(0);
  });

  it('ends one occurrence and begins another when the key changes', () => {
    const { rerender, result } = renderHook(useQueuedMessageStore, {
      initialProps: RosterOutage,
      wrapper: Wrapper,
    });
    rerender({ ...RosterOutage, queueKey: 'roster-stale' });
    const { entries } = result.current?.getSnapshot() ?? { entries: new Map() };
    expect([...entries.keys()]).toStrictEqual(['roster-stale']);
  });

  it('does nothing for a message naming no queue outside every provider', () => {
    const { result } = renderHook(useQueuedMessageStore, { initialProps: null });
    expect(result.current).toBeNull();
  });

  it('throws for a message naming a queue outside every provider', () => {
    expect(() => renderHook(useQueuedMessageStore, { initialProps: RosterOutage })).toThrow(
      'The message "roster-unavailable" names a queue outside every provider.',
    );
  });
});
