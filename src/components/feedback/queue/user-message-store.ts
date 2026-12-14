import { DateTime } from 'luxon';

import type { UserMessageQueueName } from './types';
import type { UserMessageProps } from '../user-message/UserMessage';

import { selectQueueEntries } from './select-queue-entries';

/**
 * Defines the props of a {@link UserMessage} that travel with it into a queue.
 *
 * The rest of its props describe where and how large it is drawn, which the list a queue is shown
 * in decides for every entry alike.
 */
export const QueuedUserMessageFields = [
  'actions',
  'children',
  'closeLabel',
  'icon',
  'scope',
  'status',
  'title',
  'tone',
] as const satisfies readonly (keyof UserMessageProps)[];

export type QueuedUserMessageContent = Pick<
  UserMessageProps,
  (typeof QueuedUserMessageFields)[number]
>;

/**
 * Defines a message as a sender hands it to a queue, whether through the `queue` prop on
 * {@link UserMessage} or through {@link UserMessageStore.dispatch}.
 */
export interface QueuedUserMessage extends QueuedUserMessageContent {
  /**
   * The queue, or queues, whose triggers list the message.
   */
  readonly queue: readonly UserMessageQueueName[] | UserMessageQueueName;
  /**
   * The identity the message is listed under across every queue it names.
   */
  readonly queueKey: string;
}

/**
 * Defines one message standing in the store, listed in every queue it names.
 */
export interface UserMessageQueueEntry {
  readonly content: QueuedUserMessageContent;
  readonly isDismissed: boolean;
  /**
   * Whether the entry stays listed once no mounted component registers it, as a message dispatched
   * directly and one raised to last until it is resolved both do.
   */
  readonly isLasting: boolean;
  readonly key: string;
  /**
   * The position of the entry's current occurrence among every occurrence the store has begun, so
   * that a later occurrence always carries a larger number.
   */
  readonly occurrence: number;
  readonly queues: readonly UserMessageQueueName[];
  /**
   * The instant the entry's current occurrence began.
   */
  readonly raisedAt: DateTime;
  /**
   * The number of mounted components rendering the message with the `queue` prop, which stands at
   * zero for a message only ever dispatched or one raised to last until it is resolved.
   */
  readonly registrations: number;
}

export interface UserMessageQueueState {
  readonly entries: ReadonlyMap<string, UserMessageQueueEntry>;
  /**
   * The number of occurrences the store has begun, across every entry it has held.
   */
  readonly occurrences: number;
  /**
   * The number of mounted triggers showing each queue, holding no key for a queue with none.
   */
  readonly triggers: ReadonlyMap<UserMessageQueueName, number>;
}

export interface CreateUserMessageStoreOptions {
  /**
   * The queue that lists a message none of whose own queues has a mounted trigger.
   */
  readonly fallbackQueue: UserMessageQueueName;
}

/**
 * Defines the state every queue on a page reads from, and the operations that change it.
 */
export interface UserMessageStore {
  /**
   * Withdraws one mounted component's registration of a message, ending its occurrence when no
   * registration is left and nothing raised it to last.
   */
  readonly deregister: (key: string) => void;
  /**
   * Hides the current occurrence of a message from every queue listing it.
   */
  readonly dismiss: (key: string) => void;
  /**
   * Hides the current occurrence of every message a queue lists.
   */
  readonly dismissAll: (queue: UserMessageQueueName) => void;
  /**
   * Begins a new occurrence of a message that lasts until it is resolved, replacing the content of
   * one already standing under its key and showing it again if it was dismissed.
   */
  readonly dispatch: (message: QueuedUserMessage) => void;
  readonly fallbackQueue: UserMessageQueueName;
  readonly getSnapshot: () => UserMessageQueueState;
  /**
   * Records one mounted component rendering a message, beginning its occurrence when the message is
   * not already standing.
   */
  readonly register: (message: QueuedUserMessage) => void;
  /**
   * Records a mounted trigger showing a queue, and returns the function that withdraws it.
   */
  readonly registerTrigger: (queue: UserMessageQueueName) => () => void;
  /**
   * Withdraws one mounted component's registration of a message and leaves the message standing, so
   * that it stays listed until it is dismissed or resolved.
   */
  readonly release: (key: string) => void;
  /**
   * Begins a new occurrence of a message a mounted component registers, as
   * {@link UserMessageStore.dispatch} does, without changing whether it lasts once that component
   * withdraws it.
   */
  readonly renew: (message: QueuedUserMessage) => void;
  /**
   * Ends the current occurrence of a message, whatever registers it.
   */
  readonly resolve: (key: string) => void;
  readonly subscribe: (listener: () => void) => () => void;
  /**
   * Replaces the content and the queues of a standing message without beginning a new occurrence,
   * and ignores a message that is not standing.
   */
  readonly update: (message: QueuedUserMessage) => void;
}

const toQueues = (
  queue: readonly UserMessageQueueName[] | UserMessageQueueName,
): readonly UserMessageQueueName[] => (typeof queue === 'string' ? [queue] : queue);

const toContent = ({
  queue: _queue,
  queueKey: _queueKey,
  ...content
}: QueuedUserMessage): QueuedUserMessageContent => content;

/**
 * Compares two entries' content field by field and by reference.
 *
 * A sender re-renders with new element objects for an unchanged title or action, so a deeper
 * comparison would still report every render as a change and only cost the time to walk the tree.
 */
const isSameContent = (
  current: QueuedUserMessageContent,
  next: QueuedUserMessageContent,
): boolean => QueuedUserMessageFields.every(field => current[field] === next[field]);

const isSameQueues = (
  current: readonly UserMessageQueueName[],
  next: readonly UserMessageQueueName[],
): boolean =>
  current.length === next.length && current.every((queue, index) => queue === next.at(index));

const withEntries = (
  state: UserMessageQueueState,
  change: (entries: Map<string, UserMessageQueueEntry>) => void,
): UserMessageQueueState => {
  const entries = new Map(state.entries);
  change(entries);
  return { ...state, entries };
};

const beginOccurrence = (
  state: UserMessageQueueState,
  message: QueuedUserMessage,
  { isLasting, registrations }: Pick<UserMessageQueueEntry, 'isLasting' | 'registrations'>,
): UserMessageQueueState => {
  const occurrences = state.occurrences + 1;
  return {
    ...withEntries(state, entries =>
      entries.set(message.queueKey, {
        content: toContent(message),
        isDismissed: false,
        isLasting,
        key: message.queueKey,
        occurrence: occurrences,
        queues: toQueues(message.queue),
        raisedAt: DateTime.now(),
        registrations,
      }),
    ),
    occurrences,
  };
};

/**
 * Creates the store a {@link UserMessageQueueProvider} holds for the page beneath it.
 */
export const createUserMessageStore = ({
  fallbackQueue,
}: CreateUserMessageStoreOptions): UserMessageStore => {
  let state: UserMessageQueueState = { entries: new Map(), occurrences: 0, triggers: new Map() };
  const listeners = new Set<() => void>();

  const commit = (update: (current: UserMessageQueueState) => UserMessageQueueState): void => {
    const next = update(state);
    if (next !== state) {
      state = next;
      listeners.forEach(listener => listener());
    }
  };

  const updateEntry = (
    key: string,
    update: (entry: UserMessageQueueEntry) => null | UserMessageQueueEntry,
  ): void =>
    commit(current => {
      const entry = current.entries.get(key);
      if (entry === undefined) {
        return current;
      }
      const next = update(entry);
      if (next === entry) {
        return current;
      }
      return withEntries(current, entries =>
        next === null ? entries.delete(key) : entries.set(key, next),
      );
    });

  const setTriggerCount = (queue: UserMessageQueueName, change: -1 | 1): void =>
    commit(current => {
      const triggers = new Map(current.triggers);
      const count = (triggers.get(queue) ?? 0) + change;
      if (count > 0) {
        triggers.set(queue, count);
      } else {
        triggers.delete(queue);
      }
      return { ...current, triggers };
    });
  return {
    deregister: key =>
      updateEntry(key, entry =>
        entry.registrations > 1 || entry.isLasting
          ? { ...entry, registrations: Math.max(entry.registrations - 1, 0) }
          : null,
      ),
    dismiss: key =>
      updateEntry(key, entry => (entry.isDismissed ? entry : { ...entry, isDismissed: true })),
    dismissAll: queue =>
      commit(current => {
        const listed = selectQueueEntries(current, { fallbackQueue, queue });
        if (listed.length === 0) {
          return current;
        }
        return withEntries(current, entries =>
          listed.forEach(entry => entries.set(entry.key, { ...entry, isDismissed: true })),
        );
      }),
    dispatch: message =>
      commit(current =>
        beginOccurrence(current, message, {
          isLasting: true,
          registrations: current.entries.get(message.queueKey)?.registrations ?? 0,
        }),
      ),
    fallbackQueue,
    getSnapshot: () => state,
    register: message =>
      commit(current => {
        const entry = current.entries.get(message.queueKey);
        if (entry === undefined) {
          return beginOccurrence(current, message, { isLasting: false, registrations: 1 });
        }
        return withEntries(current, entries =>
          entries.set(entry.key, { ...entry, registrations: entry.registrations + 1 }),
        );
      }),
    registerTrigger: queue => {
      setTriggerCount(queue, 1);
      return () => setTriggerCount(queue, -1);
    },
    release: key =>
      updateEntry(key, entry => ({
        ...entry,
        isLasting: true,
        registrations: Math.max(entry.registrations - 1, 0),
      })),
    renew: message =>
      commit(current => {
        const entry = current.entries.get(message.queueKey);
        return beginOccurrence(current, message, {
          isLasting: entry?.isLasting ?? false,
          registrations: entry?.registrations ?? 0,
        });
      }),
    resolve: key => updateEntry(key, () => null),
    subscribe: listener => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update: message =>
      updateEntry(message.queueKey, entry => {
        const content = toContent(message);
        const queues = toQueues(message.queue);
        if (isSameContent(entry.content, content) && isSameQueues(entry.queues, queues)) {
          return entry;
        }
        return { ...entry, content, queues };
      }),
  };
};
