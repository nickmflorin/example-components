import type { Exact } from '@example/lib/types';

import type { CompletedFields } from './file-transitions';

import { logger } from '@/logger';

import * as types from '../../types';

import { FileTransitions } from './file-transitions';

export interface FileQueueState<T> {
  /**
   * The id of every file that has entered the list, drawn last to first: a file the reader enqueues
   * goes on top, and a stored arrival is placed by its upload time. No entered id moves.
   */
  readonly entered: readonly string[];
  /**
   * The ids of the landed transfers still inside their window, which the queue shows as landed
   * however soon the store lists them.
   */
  readonly held: ReadonlySet<string>;
  /**
   * The transfers, in the order they were enqueued, whichever {@link FileState} each has reached.
   */
  readonly queued: readonly types.QueuedFile<T>[];
}

/**
 * Defines what a transition of one {@link QueuedFile} leaves behind: the file as it now is, and the
 * {@link FileQueueState} it now sits in.
 */
export interface FileTransition<T, Next extends types.QueuedFile<T>> {
  readonly item: Next;
  readonly state: FileQueueState<T>;
}

/**
 * Reports a transition applied to a file whose state cannot take it.
 *
 * Every transition names the states it leaves from, and a file in any other state reaching it is a
 * defect in whatever drove the file there. It is reported rather than thrown because the queue is
 * the wrong place to bring a page down from: the file is left as it was, where the reader can still
 * dismiss or retry it, and the report says what went wrong.
 */
const reportIllegalTransition = (
  id: string,
  state: types.FileState,
  expected: readonly types.FileState[],
): void => {
  logger.error(
    `The file "${id}" is ${state}, and only a file that is ${expected.join(' or ')} can take ` +
      'this transition. The file was left as it was.',
  );
};

const isAmong = <T, S extends types.FileState>(
  item: types.QueuedFile<T>,
  states: readonly S[],
): item is types.QueuedFile<T, S> => states.includes(item.state as S);

/**
 * Returns the ids of stored files in the order they reached the store, oldest first.
 *
 * The list is drawn from its last entry to its first, so entering the stored files in this order is
 * what puts the most recent of them on top.
 */
const enteredByUploadedAt = <T>(records: readonly types.SavedFile<T>[]): readonly string[] =>
  records
    .toSorted((first, second) => first.uploadedAt - second.uploadedAt)
    .map(record => record.id);

const recordsById = <T>(
  records: readonly types.SavedFile<T>[],
): ReadonlyMap<string, types.SavedFile<T>> => new Map(records.map(record => [record.id, record]));

/**
 * Returns the stored ids the queue answers for itself, those of its landed and confirmed transfers,
 * which the stored files are listed without so that one file is never two rows.
 */
const absorbedIds = <T>(state: FileQueueState<T>): ReadonlySet<string> =>
  new Set(
    state.queued.flatMap(item =>
      item.state === types.FileState.Complete || item.state === types.FileState.Confirmed
        ? [item.storedId]
        : [],
    ),
  );

/**
 * Returns a landed or confirmed transfer's `uploadedAt`, or `Infinity` for any other transfer, so
 * an arrival is never placed above one.
 */
const uploadedAtOf = <T>(item: types.QueuedFile<T>): number =>
  item.state === types.FileState.Complete || item.state === types.FileState.Confirmed
    ? item.uploadedAt
    : Infinity;

const differs = <T>(next: readonly T[], current: readonly T[]): boolean =>
  next.length !== current.length || next.some((item, index) => item !== current.at(index));

/**
 * Returns a confirmed file as the store describes it now, so a record that changes after the
 * transfer (a rename or a new scope) reaches the row it is shown on.
 *
 * A record that is gone is the one render between the store dropping it and the queue letting the
 * file go, and the file is shown as it last was for that render rather than blinking.
 */
const asRecorded = <T>(
  item: types.QueuedFile<T>,
  records: ReadonlyMap<string, types.SavedFile<T>>,
): types.QueuedFile<T> => {
  if (item.state !== types.FileState.Confirmed) {
    return item;
  }
  const record = records.get(item.storedId);
  return record === undefined ? item : FileTransitions.confirm(item, record);
};

/**
 * Defines everything a queue does to its {@link FileQueueState}, and what each action leaves
 * behind.
 *
 * A change to a file the queue is not holding answers null, because a file can be withdrawn while
 * its transfer is still answering. A change to a file in a state that cannot take it answers null
 * as well, after reporting it, because nothing drives a file there legitimately and the queue is
 * not the place to bring a page down from.
 *
 * Every method takes the state and returns the state it leaves, so the machine can be exercised
 * with no queue around it.
 */
export const FileQueueMachine = {
  /**
   * Marks a {@link TransferringFile} as having reached the fraction the {@link FileTransport}
   * reports.
   */
  advance<T>(
    state: FileQueueState<T>,
    id: string,
    progress: number,
  ): FileTransition<T, types.TransferringFile> | null {
    return this.patch(state, id, [types.FileState.Transferring], current =>
      FileTransitions.advance(current, progress),
    );
  },
  /**
   * Marks a {@link TransferringFile} as the {@link CompletedFile} the store answered with, and
   * holds it for its window.
   */
  complete<T, Fields extends CompletedFields<T>>(
    state: FileQueueState<T>,
    id: string,
    fields: Exact<CompletedFields<T>, Fields>,
  ): FileTransition<T, types.CompletedFile<T>> | null {
    return this.hold(
      this.patch(state, id, [types.FileState.Transferring], current =>
        FileTransitions.complete(current, fields),
      ),
    );
  },
  /**
   * Reads the store's listing onto the transfers it answers for.
   *
   * A landed transfer whose record has not arrived is left as it is, because a store slower than
   * the window is the ordinary case rather than a loss.
   */
  consult<T>(state: FileQueueState<T>, saved: readonly types.SavedFile<T>[]): FileQueueState<T> {
    const records = recordsById(saved);
    const queued = state.queued.flatMap((item): readonly types.QueuedFile<T>[] => {
      switch (item.state) {
        case types.FileState.Complete: {
          const record = records.get(item.storedId);
          return record === undefined || state.held.has(item.id)
            ? [item]
            : [FileTransitions.confirm(item, record)];
        }
        case types.FileState.Confirmed:
          return records.has(item.storedId) ? [item] : [];
        case types.FileState.Failed:
        case types.FileState.Pending:
        case types.FileState.Transferring:
        case types.FileState.Unconfirmed:
          return [item];
      }
    });
    return differs(queued, state.queued) ? { ...state, queued } : state;
  },
  /**
   * Adds a file the reader chose as a {@link PendingFile}, above everything present.
   */
  enqueue<T>(state: FileQueueState<T>, file: File): FileTransition<T, types.PendingFile> {
    const item = FileTransitions.enqueue(file);
    return {
      item,
      state: {
        ...state,
        entered: [...state.entered, item.id],
        queued: [...state.queued, item],
      },
    };
  },
  /**
   * Enters the {@link SavedFile}s that have appeared since the list was last drawn and belong to no
   * transfer, each placed by its `uploadedAt` among the entered files so the newest is drawn first.
   * Each arrival is placed against a transfer by when it landed, and any transfer that has not
   * counts as newest. An entered id with nothing behind it keeps its place. A record a landed or
   * confirmed transfer answers for is never entered: it confirms that transfer through
   * {@link FileQueueMachine.consult} instead.
   */
  enterArrivals<T>(
    state: FileQueueState<T>,
    saved: readonly types.SavedFile<T>[],
  ): FileQueueState<T> {
    const entered = new Set(state.entered);
    const absorbed = absorbedIds(state);
    const arriving = saved
      .filter(record => !entered.has(record.id) && !absorbed.has(record.id))
      .toSorted((first, second) => first.uploadedAt - second.uploadedAt);
    if (arriving.length === 0) {
      return state;
    }
    const uploadedAtById = new Map([
      ...saved.map(record => [record.id, record.uploadedAt] as const),
      ...state.queued.map(item => [item.id, uploadedAtOf(item)] as const),
    ]);
    const placed = arriving.reduce((ids, record) => {
      const index = ids.findIndex(id => (uploadedAtById.get(id) ?? -Infinity) > record.uploadedAt);
      return ids.toSpliced(index === -1 ? ids.length : index, 0, record.id);
    }, state.entered);
    return { ...state, entered: placed };
  },
  /**
   * Marks a {@link TransferringFile} as the {@link FailedFile} the transport refused.
   */
  fail<T>(
    state: FileQueueState<T>,
    id: string,
    error: string,
  ): FileTransition<T, types.FailedFile> | null {
    return this.patch(state, id, [types.FileState.Transferring], current =>
      FileTransitions.fail(current, error),
    );
  },
  /**
   * Keeps the file a {@link FileTransition} produced inside its window, however soon the store
   * lists it, until {@link FileQueueMachine.release} lets the window close.
   */
  hold<T, Next extends types.QueuedFile<T>>(
    transition: FileTransition<T, Next> | null,
  ): FileTransition<T, Next> | null {
    return transition === null
      ? null
      : {
          ...transition,
          state: {
            ...transition.state,
            held: new Set(transition.state.held).add(transition.item.id),
          },
        };
  },
  /**
   * Applies the {@link types.FileTransferResult<T>} the {@link FileTransport} returned to the file
   * it belongs to, whether the upload failed, landed or went unconfirmed.
   */
  includeResult<T>(
    state: FileQueueState<T>,
    id: string,
    result: types.FileTransferResult<T>,
  ): FileTransition<T, types.FailedFile | types.SettledFile<T>> | null {
    switch (result.state) {
      case types.FileState.Complete:
        return this.complete(state, id, {
          custom: result.custom,
          storedId: result.storedId,
          uploadedAt: result.uploadedAt,
        });
      case types.FileState.Failed:
        return this.fail(state, id, result.error);
      case types.FileState.Unconfirmed:
        return this.markUnconfirmed(state, id);
    }
  },
  /**
   * Returns the {@link FileQueueState} a queue starts in, listing the {@link SavedFile}s it was
   * created with, most recent on top.
   */
  initialize<T>(saved: readonly types.SavedFile<T>[]): FileQueueState<T> {
    return { entered: enteredByUploadedAt(saved), held: new Set(), queued: [] };
  },
  /**
   * Returns every {@link FileQueueItem} the queue lists, newest first, with each
   * {@link ConfirmedFile} read afresh from the record the store lists for it.
   *
   * An entered id with no file behind it is the ordinary case for a file that has since been
   * dismissed or deleted: the id stays entered so that nothing else moves, and the row it named is
   * not drawn.
   */
  list<T>(
    state: FileQueueState<T>,
    saved: readonly types.SavedFile<T>[],
  ): readonly types.FileQueueItem<T>[] {
    const records = recordsById(saved);
    const absorbed = absorbedIds(state);
    const files = new Map<string, types.FileQueueItem<T>>([
      ...state.queued.map(item => [item.id, asRecorded(item, records)] as const),
      ...saved.flatMap(record => (absorbed.has(record.id) ? [] : [[record.id, record] as const])),
    ]);
    return state.entered.toReversed().flatMap(id => {
      const item = files.get(id);
      return item === undefined ? [] : [item];
    });
  },
  /**
   * Marks a {@link TransferringFile} as the {@link UnconfirmedFile} a transport reports when the
   * store took the bytes and its answer could not be read, and holds it for its window.
   */
  markUnconfirmed<T>(
    state: FileQueueState<T>,
    id: string,
  ): FileTransition<T, types.UnconfirmedFile> | null {
    return this.hold(
      this.patch(state, id, [types.FileState.Transferring], current =>
        FileTransitions.markUnconfirmed(current),
      ),
    );
  },
  /**
   * Applies one change to the {@link QueuedFile} with the given id, or nothing where the queue is
   * not holding the file or the file is in a {@link FileState} the change does not leave from.
   */
  patch<T, From extends types.FileState, Next extends types.QueuedFile<T>>(
    state: FileQueueState<T>,
    id: string,
    from: readonly From[],
    transition: (current: types.QueuedFile<T, From>) => Next,
  ): FileTransition<T, Next> | null {
    const current = state.queued.find(item => item.id === id);
    if (current === undefined) {
      return null;
    }
    if (!isAmong(current, from)) {
      reportIllegalTransition(id, current.state, from);
      return null;
    }
    const item = transition(current);
    return {
      item,
      state: { ...state, queued: state.queued.map(queued => (queued.id === id ? item : queued)) },
    };
  },
  /**
   * Lets the window {@link FileQueueMachine.hold} opened on a file close, after which
   * {@link FileQueueMachine.consult} may confirm it.
   */
  release<T>(state: FileQueueState<T>, id: string): FileQueueState<T> {
    if (!state.held.has(id)) {
      return state;
    }
    const held = new Set(state.held);
    held.delete(id);
    return { ...state, held };
  },
  /**
   * Marks a {@link PendingFile} or a {@link FailedFile} as a {@link TransferringFile} from the
   * beginning.
   */
  start<T>(state: FileQueueState<T>, id: string): FileTransition<T, types.TransferringFile> | null {
    return this.patch(state, id, [types.FileState.Failed, types.FileState.Pending], current =>
      FileTransitions.start(current),
    );
  },
  /**
   * Removes a {@link QueuedFile} from the queue and from any window it was held in.
   *
   * The file's place in the list stays taken, so nothing beneath it moves.
   */
  withdraw<T>(state: FileQueueState<T>, id: string): FileQueueState<T> {
    if (!state.queued.some(item => item.id === id)) {
      return state;
    }
    return {
      ...this.release(state, id),
      queued: state.queued.filter(item => item.id !== id),
    };
  },
};
