import type { UserMessageQueueName } from './types';
import type { UserMessageQueueEntry, UserMessageQueueState } from './user-message-store';

import { Status } from '../../../appearance/enums';

export interface SelectQueueEntriesOptions {
  /**
   * The queue that also lists every message none of whose own queues has a mounted trigger.
   */
  readonly fallbackQueue: UserMessageQueueName;
  readonly queue: UserMessageQueueName;
}

const StatusRanks: Record<`${Status}`, number> = {
  [Status.Empty]: 4,
  [Status.Error]: 0,
  [Status.Info]: 2,
  [Status.Success]: 3,
  [Status.Warning]: 1,
};

const UnratedRank = 5;

const rankOf = (entry: UserMessageQueueEntry): number =>
  entry.content.status === undefined ? UnratedRank : StatusRanks[entry.content.status];

const isListedIn = (
  state: UserMessageQueueState,
  entry: UserMessageQueueEntry,
  { fallbackQueue, queue }: SelectQueueEntriesOptions,
): boolean =>
  entry.queues.includes(queue) ||
  (queue === fallbackQueue && !entry.queues.some(own => state.triggers.has(own)));

/**
 * Selects the undismissed messages a queue lists, the most severe first and the newest first within
 * a status.
 */
export const selectQueueEntries = (
  state: UserMessageQueueState,
  options: SelectQueueEntriesOptions,
): readonly UserMessageQueueEntry[] =>
  [...state.entries.values()]
    .filter(entry => !entry.isDismissed && isListedIn(state, entry, options))
    .sort((a, b) => rankOf(a) - rankOf(b) || b.occurrence - a.occurrence);
