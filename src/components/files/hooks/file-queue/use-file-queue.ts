import { useCallback, useEffect, useMemo, useReducer, useRef, useSyncExternalStore } from 'react';

import type { FileQueueStore } from './file-queue-store';

import { logger } from '@/logger';

import * as types from '../../types';

import { FileQueueMachine } from './file-queue-machine';
import { createFileQueueStore } from './file-queue-store';

export interface FileQueueOptions<T> {
  /**
   * The message a file shows when its transport threw rather than answering and what it threw
   * carried no message of its own.
   *
   * The kit holds no copy, so the one string it could otherwise be forced to invent is supplied
   * through this option.
   */
  readonly fallbackErrorMessage: string;
  /**
   * A callback invoked with the {@link types.SettledFile<T>}s whose bytes reached the store, as
   * soon as they do.
   *
   * The callback fires immediately rather than after the file has finished being shown, because a
   * consumer answers it by reading the store, and that read is what confirms the transfer on the
   * page. Delaying the callback delays the record rather than the transfer, and leaves everything
   * else reading the same source stale for the length of the window.
   *
   * The callback takes a list because several files finishing moments apart are one event to
   * whatever answers it. The queue does not wait for the callback, so it is not expected to return
   * a promise.
   *
   * The callback fires for an unconfirmed file as well as a landed one. The store holds the bytes
   * in both cases, and the unconfirmed one needs the read more than the landed one does, because
   * nothing else will ever put its record on the page.
   */
  readonly onComplete?: (items: readonly types.SettledFile<T>[]) => void;
  /**
   * The files the store lists, which the queue lists alongside the ones it is transferring.
   *
   * The files are held as given rather than copied, so a fresh array on every render rebuilds the
   * merged list and every consumer of it re-renders. Pass a value that changes when the stored
   * files do, such as a loader's or a memo over one.
   */
  readonly saved?: readonly types.SavedFile<T>[];
  /**
   * The time a landed transfer is shown as landed before the store's record may be read onto it, in
   * milliseconds.
   *
   * The value is a floor rather than a delay, so a store that answers instantly does not turn the
   * transfer into a stored row before the reader saw it finish, and a slow one costs nothing on top
   * of what it already cost.
   *
   * An unconfirmed file is retired at the end of the window instead, because no record is coming
   * that could confirm it.
   *
   * @default 2000
   */
  readonly settleMs?: number;
  /**
   * The callback that performs the transfer of a file the queue manages, invoked for every file as
   * soon as it is enqueued and again for any file that is retried.
   */
  readonly transport: types.FileTransport<T>;
}

export interface FileQueueApi<T> {
  /**
   * Removes one file that failed or is still going, aborting its request in the second case. Every
   * other file is left exactly as it was. A file in any other state is not the queue's to remove,
   * and asking is reported and refused.
   */
  readonly dismiss: (id: string) => void;
  readonly enqueue: (files: FileList | readonly File[]) => void;
  /**
   * Every file the queue lists, newest first.
   *
   * A file's place is fixed the moment it enters the list and never changes while the page lives. A
   * stored record that matches a landed transfer is not entered at all: it confirms that transfer,
   * in the transfer's own place.
   */
  readonly items: readonly types.FileQueueItem<T>[];
  /**
   * The transfers alone, in the order they were enqueued, whichever state each has reached.
   *
   * A transfer that landed stays in this list as the confirmed file it becomes.
   */
  readonly queued: readonly types.QueuedFile<T>[];
  /**
   * Sends one failed file again, in place, leaving every other file exactly as it was. A file in
   * any other state has nothing to send again, and asking for one is reported and refused.
   */
  readonly retry: (id: string) => void;
  /**
   * The stored files alone, exactly as they were supplied.
   */
  readonly saved: readonly types.SavedFile<T>[];
}

/**
 * Defines what a queue lists as stored when its consumer supplies nothing.
 *
 * The constant is one shared array rather than a literal default, so a queue that is only
 * transferring hands its consumers the same reference on every render.
 */
const NoSavedFiles: readonly never[] = [];

/**
 * Defines how long a landed transfer is shown as landed when its consumer names no window of its
 * own, in milliseconds.
 *
 * The window is long enough to read the mark that says the file arrived, and short enough that the
 * stored row is not visibly withheld.
 */
const DefaultSettleMs = 2_000;

/**
 * Defines how long completions are gathered before the queue reports a second time, in
 * milliseconds.
 *
 * A consumer answers a completion by reading the store, and several files finishing moments apart
 * would otherwise each ask for a read of their own. The first completion is reported as it happens
 * and starts this window; everything landing inside it is reported once, together, when it closes.
 */
const CompletionCoalesceMs = 250;

/**
 * Defines the states a control may dismiss a file from: one that failed, or one still on its way,
 * whose request is aborted for it.
 */
const DismissibleStates = [
  types.FileState.Failed,
  types.FileState.Pending,
  types.FileState.Transferring,
] as const satisfies readonly types.FileState[];

const RetryStates = [types.FileState.Failed] as const satisfies readonly types.FileState[];

const failureMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message.length > 0 ? error.message : fallback;

/**
 * Returns whether a control may act on the file it names, reporting why not where it may not.
 *
 * A control naming a file the queue is not holding, or one in a state the control does not apply
 * to, is a surface's wiring mistake rather than the queue's, so it is reported where it can be seen
 * and the queue is left exactly as it was.
 */
const mayControl = <T>(
  action: string,
  queued: readonly types.QueuedFile<T>[],
  id: string,
  states: readonly types.FileState[],
): boolean => {
  const item = queued.find(candidate => candidate.id === id);
  if (item !== undefined && states.includes(item.state)) {
    return true;
  }
  logger.warn(
    item === undefined
      ? `A file queue was asked to ${action} a file it is not holding: "${id}".`
      : `A file queue was asked to ${action} the ${item.state} file "${id}", which only a ` +
          `${states.join(' or ')} file can be.`,
  );
  return false;
};

/**
 * Creates the queue's store once, on the first render, and hands back the same one thereafter.
 *
 * The store is React state that never changes rather than a memo, because a memo is a performance
 * hint React may discard and the store holds the queue's whole state. It is a reducer rather than
 * `useState` because a state value with no setter has no legitimate spelling under the
 * destructuring rule `react/hook-use-state` applies, and rather than a ref because a ref read
 * during render is what `react-hooks/refs` exists to refuse.
 */
const useFileQueueStore = <T>(saved: readonly types.SavedFile<T>[]): FileQueueStore<T> =>
  useReducer(
    /* istanbul ignore next -- unreachable by construction: nothing dispatches, because the store is
       created once and never replaced. The reducer exists only to give `useReducer` the shape it
       requires, and it can be removed when the store stops being created through a reducer. */
    (store: FileQueueStore<T>) => store,
    saved,
    initial => createFileQueueStore(FileQueueMachine.initialize(initial)),
  )[0];

/**
 * Runs a queue of files, each transferring, failing, retrying and landing on its own, alongside the
 * files the store already lists.
 *
 * Every file is sent the moment it is enqueued and thereafter answers only for itself: a rejection
 * marks that one file failed and leaves the rest going, and retry and dismiss reach exactly the id
 * they name.
 *
 * A file keeps one identity for the life of the page: the id a transfer is enqueued under is the id
 * it is listed under after it lands and after the store lists it, so the row the reader is looking
 * at never moves.
 *
 * The transport and the completion callback are read through a ref so that every callback returned
 * here is referentially stable whether or not the consumer memoized what it passed in.
 */
export const useFileQueue = <T>({
  fallbackErrorMessage,
  onComplete,
  saved = NoSavedFiles,
  settleMs = DefaultSettleMs,
  transport,
}: FileQueueOptions<T>): FileQueueApi<T> => {
  const store = useFileQueueStore(saved);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const controllers = useRef(new Map<string, AbortController>());
  const settles = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const coalescing = useRef<null | ReturnType<typeof setTimeout>>(null);
  const gathered = useRef<readonly types.SettledFile<T>[]>([]);
  const latest = useRef({ fallbackErrorMessage, onComplete, saved, settleMs, transport });

  useEffect(() => {
    latest.current = { fallbackErrorMessage, onComplete, saved, settleMs, transport };
  });

  useEffect(() => {
    const inFlight = controllers.current;
    const settling = settles.current;
    return () => {
      inFlight.forEach(controller => controller.abort());
      settling.forEach(settle => clearTimeout(settle));
      if (coalescing.current !== null) {
        clearTimeout(coalescing.current);
      }
    };
  }, []);

  useEffect(() => {
    store.commit(current =>
      FileQueueMachine.consult(FileQueueMachine.enterArrivals(current, saved), saved),
    );
  }, [saved, store]);

  /**
   * Reports a file whose bytes reached the store, at most twice per burst.
   *
   * The first completion is reported as it happens, because the consumer answering it is fetching
   * the record that confirms the file on screen and every moment of that is a moment the reader is
   * waiting. What follows within the window is gathered and reported once, so a reader dropping ten
   * files at once costs two reads rather than ten.
   */
  const notify = useCallback((item: types.SettledFile<T>) => {
    if (coalescing.current !== null) {
      gathered.current = [...gathered.current, item];
      return;
    }
    latest.current.onComplete?.([item]);
    coalescing.current = setTimeout(() => {
      coalescing.current = null;
      if (gathered.current.length > 0) {
        const batch = gathered.current;
        gathered.current = [];
        latest.current.onComplete?.(batch);
      }
    }, CompletionCoalesceMs);
  }, []);

  const withdraw = useCallback(
    (id: string) => {
      controllers.current.get(id)?.abort();
      controllers.current.delete(id);
      store.commit(current => FileQueueMachine.withdraw(current, id));
    },
    [store],
  );

  const settle = useCallback(
    (item: types.SettledFile<T>) => {
      settles.current.set(
        item.id,
        setTimeout(() => {
          settles.current.delete(item.id);
          if (item.state === types.FileState.Unconfirmed) {
            withdraw(item.id);
            return;
          }
          store.commit(current =>
            FileQueueMachine.consult(
              FileQueueMachine.release(current, item.id),
              latest.current.saved,
            ),
          );
        }, latest.current.settleMs),
      );
    },
    [store, withdraw],
  );

  const send = useCallback(
    async (id: string) => {
      controllers.current.get(id)?.abort();
      const controller = new AbortController();
      controllers.current.set(id, controller);
      const started = store.transition(current => FileQueueMachine.start(current, id));
      /* istanbul ignore next -- unreachable for every caller: `enqueue` commits the file as pending
         in the statement before this one and `retry` verifies it is failed, so the transition
         cannot refuse. The branch exists because `start` answers null for a file the queue is not
         holding, which is a case those two callers have already ruled out. */
      if (started === null) {
        return;
      }
      let result: types.FileTransferResult<T>;
      try {
        result = await latest.current.transport(started.file, {
          onProgress: progress => {
            if (!controller.signal.aborted) {
              store.transition(current => FileQueueMachine.advance(current, id, progress));
            }
          },
          signal: controller.signal,
        });
      } catch (error) {
        controllers.current.delete(id);
        if (!controller.signal.aborted) {
          store.transition(current =>
            FileQueueMachine.fail(
              current,
              id,
              failureMessage(error, latest.current.fallbackErrorMessage),
            ),
          );
        }
        return;
      }
      controllers.current.delete(id);
      if (controller.signal.aborted) {
        return;
      }
      const outcome = store.transition(current =>
        FileQueueMachine.includeResult(current, id, result),
      );
      if (outcome === null || outcome.state === types.FileState.Failed) {
        return;
      }
      notify(outcome);
      settle(outcome);
    },
    [notify, settle, store],
  );

  const enqueue = useCallback(
    (incoming: FileList | readonly File[]) => {
      Array.from(incoming).forEach(file => {
        const enqueued = FileQueueMachine.enqueue(store.getSnapshot(), file);
        store.commit(() => enqueued.state);
        void send(enqueued.item.id);
      });
    },
    [send, store],
  );

  const dismiss = useCallback(
    (id: string) => {
      if (mayControl('dismiss', store.getSnapshot().queued, id, DismissibleStates)) {
        withdraw(id);
      }
    },
    [store, withdraw],
  );

  const retry = useCallback(
    (id: string) => {
      if (mayControl('retry', store.getSnapshot().queued, id, RetryStates)) {
        void send(id);
      }
    },
    [send, store],
  );

  const items = useMemo(() => FileQueueMachine.list(state, saved), [saved, state]);
  return useMemo(
    () => ({ dismiss, enqueue, items, queued: state.queued, retry, saved }),
    [dismiss, enqueue, items, retry, saved, state.queued],
  );
};
