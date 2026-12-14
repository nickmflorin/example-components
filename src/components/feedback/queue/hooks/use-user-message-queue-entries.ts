import { useMemo, useSyncExternalStore } from 'react';

import type { UserMessageQueueName } from '../types';
import type { UserMessageQueueEntry } from '../user-message-store';

import { selectQueueEntries } from '../select-queue-entries';

import { useUserMessageStore } from './use-user-message-store';

/**
 * Selects the entries a queue lists and the most recently raised of them.
 */
export const useUserMessageQueueEntries = (
  queue: UserMessageQueueName,
): {
  readonly entries: readonly UserMessageQueueEntry[];
  readonly newest: undefined | UserMessageQueueEntry;
} => {
  const store = useUserMessageStore();
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const entries = useMemo(
    () => selectQueueEntries(state, { fallbackQueue: store.fallbackQueue, queue }),
    [queue, state, store.fallbackQueue],
  );
  const newest = entries.reduce<undefined | UserMessageQueueEntry>(
    (latest, entry) =>
      latest === undefined || entry.occurrence > latest.occurrence ? entry : latest,
    undefined,
  );
  return { entries, newest };
};
