import { DateTime } from 'luxon';
import { describe, expect, it } from 'vitest';

import type { Status } from '../../../../appearance/enums';
import type { UserMessageQueueName } from '../../queue/types';
import type { UserMessageQueueEntry, UserMessageQueueState } from '../../queue/user-message-store';

import { selectQueueEntries } from '../../queue/select-queue-entries';

interface EntryFixture {
  readonly isDismissed?: boolean;
  readonly key: string;
  readonly occurrence: number;
  readonly queues: readonly UserMessageQueueName[];
  readonly status?: `${Status}`;
}

const makeEntry = ({ isDismissed = false, status, ...entry }: EntryFixture) =>
  ({
    ...entry,
    content: { status, title: entry.key },
    isDismissed,
    isLasting: true,
    raisedAt: DateTime.fromISO('2026-09-24T19:30:00Z'),
    registrations: 0,
  }) satisfies UserMessageQueueEntry;

const makeState = (
  entries: readonly EntryFixture[],
  triggers: readonly UserMessageQueueName[] = [],
): UserMessageQueueState => ({
  entries: new Map(entries.map(entry => [entry.key, makeEntry(entry)])),
  occurrences: entries.length,
  triggers: new Map(triggers.map(queue => [queue, 1])),
});

const keysOf = (entries: readonly UserMessageQueueEntry[]): readonly string[] =>
  entries.map(entry => entry.key);

describe('selectQueueEntries', () => {
  it('lists the undismissed messages naming the queue and nothing else', () => {
    const state = makeState(
      [
        { key: 'roster', occurrence: 1, queues: ['items-catalog'] },
        { isDismissed: true, key: 'photos', occurrence: 2, queues: ['items-catalog'] },
        { key: 'calendar', occurrence: 3, queues: ['sessions'] },
      ],
      ['items-catalog', 'sessions'],
    );
    const listed = selectQueueEntries(state, { fallbackQueue: 'app', queue: 'items-catalog' });
    expect(keysOf(listed)).toStrictEqual(['roster']);
  });

  it.each<[string, readonly UserMessageQueueName[], readonly string[]]>([
    ['no trigger is mounted for its own queue', [], ['roster']],
    ['only another queue has a mounted trigger', ['sessions'], ['roster']],
    ['a trigger is mounted for its own queue', ['items-catalog'], []],
  ])('lists a message in the fallback queue when %s', (_label, triggers, expected) => {
    const state = makeState(
      [{ key: 'roster', occurrence: 1, queues: ['items-catalog'] }],
      triggers,
    );
    const listed = selectQueueEntries(state, { fallbackQueue: 'app', queue: 'app' });
    expect(keysOf(listed)).toStrictEqual(expected);
  });

  it('orders by status, the most urgent first, then the newest first within a status', () => {
    const state = makeState([
      { key: 'unrated', occurrence: 1, queues: ['app'] },
      { key: 'old-warning', occurrence: 2, queues: ['app'], status: 'warning' },
      { key: 'success', occurrence: 3, queues: ['app'], status: 'success' },
      { key: 'error', occurrence: 4, queues: ['app'], status: 'error' },
      { key: 'info', occurrence: 5, queues: ['app'], status: 'info' },
      { key: 'new-warning', occurrence: 6, queues: ['app'], status: 'warning' },
    ]);
    const listed = selectQueueEntries(state, { fallbackQueue: 'app', queue: 'app' });
    expect(keysOf(listed)).toStrictEqual([
      'error',
      'new-warning',
      'old-warning',
      'info',
      'success',
      'unrated',
    ]);
  });
});
