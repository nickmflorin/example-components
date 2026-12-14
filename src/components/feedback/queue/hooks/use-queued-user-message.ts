import { use, useEffect, useEffectEvent, useRef } from 'react';

import type { UserMessageQueueLifetime } from '../types';
import type { QueuedUserMessage, UserMessageStore } from '../user-message-store';

import { UserMessageQueueContext } from '../context';

type Withdrawal = (store: UserMessageStore, key: string) => void;

/**
 * Defines how each lifetime withdraws a message: when the condition it reports is lowered while the
 * component stays mounted, and when the component unmounts with it still raised.
 */
const LifetimeWithdrawals: Record<
  UserMessageQueueLifetime,
  { readonly lowered: Withdrawal; readonly unmounted: Withdrawal }
> = {
  mounted: {
    lowered: (store, key) => store.deregister(key),
    unmounted: (store, key) => store.deregister(key),
  },
  'until-resolved': {
    lowered: (store, key) => store.resolve(key),
    unmounted: (store, key) => store.release(key),
  },
};

export interface QueuedUserMessageOptions {
  /**
   * Whether the condition the message reports still holds.
   *
   * @default true
   */
  readonly isRaised?: boolean;
  /**
   * The rule for how long the message stays listed once the component unmounts.
   *
   * @default 'mounted'
   */
  readonly lifetime?: UserMessageQueueLifetime;
  /**
   * The value whose change, compared by identity, begins a new occurrence of the message, listed
   * again as newly raised whether or not the reader dismissed the last one.
   */
  readonly occurrence?: unknown;
}

/**
 * Keeps a message registered with its queues while the calling component is mounted and the message
 * is raised, and does nothing for a message that names no queue.
 *
 * @param {QueuedUserMessage | null} message The message to register, or null to register nothing.
 * @param {QueuedUserMessageOptions} [options]
 *   Whether the message is raised, how long it stays listed once the component unmounts, and the
 *   value whose change begins a new occurrence of it.
 *
 * @throws {Error} When a message names a queue outside every {@link UserMessageQueueProvider}.
 */
export const useQueuedUserMessage = (
  message: null | QueuedUserMessage,
  { isRaised = true, lifetime = 'mounted', occurrence }: QueuedUserMessageOptions = {},
): void => {
  const store = use(UserMessageQueueContext);
  const readMessage = useEffectEvent(() => message);
  const readIsRaised = useEffectEvent(() => isRaised);
  const readLifetime = useEffectEvent(() => lifetime);
  const lastOccurrence = useRef(occurrence);
  const queueKey = message?.queueKey;
  useEffect(() => {
    const registered = readMessage();
    if (store === null || registered === null || !isRaised) {
      return;
    }
    store.register(registered);
    return () => {
      const withdrawals = LifetimeWithdrawals[readLifetime()];
      const withdraw = readIsRaised() ? withdrawals.unmounted : withdrawals.lowered;
      withdraw(store, registered.queueKey);
    };
  }, [isRaised, queueKey, store]);
  useEffect(() => {
    if (Object.is(lastOccurrence.current, occurrence)) {
      return;
    }
    lastOccurrence.current = occurrence;
    const raised = readMessage();
    if (store !== null && raised !== null && readIsRaised()) {
      store.renew(raised);
    }
  }, [occurrence, store]);
  useEffect(() => {
    if (store !== null && message !== null && isRaised) {
      store.update(message);
    }
  });
  if (message !== null && store === null) {
    throw new Error(`The message "${message.queueKey}" names a queue outside every provider.`);
  }
};
