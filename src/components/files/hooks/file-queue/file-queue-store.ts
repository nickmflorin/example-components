import type { FileQueueState, FileTransition } from './file-queue-machine';
import type * as types from '../../types';

export interface FileQueueStore<T> {
  /**
   * Applies a change to the {@link FileQueueState<T>} and returns the state it left, telling every
   * user where the state actually changed.
   */
  readonly commit: (update: (current: FileQueueState<T>) => FileQueueState<T>) => FileQueueState<T>;
  readonly getSnapshot: () => FileQueueState<T>;
  readonly subscribe: (listener: () => void) => () => void;
  /**
   * Applies a transition to one file in the queue and returns the {@link types.QueuedFile<T>} in
   * the state it now has, or null where the queue is not holding the file.
   */
  readonly transition: <Next extends types.QueuedFile<T>>(
    update: (current: FileQueueState<T>) => FileTransition<T, Next> | null,
  ) => Next | null;
}

/**
 * Creates the store a queue keeps its state in.
 *
 * The state lives outside React so that a transition can be applied and its result read in the same
 * synchronous step. A transport answering with a landed file needs that file at once, to report it
 * and to start its window, and a React state update cannot hand it back: the updater runs at the
 * next render, after the answer has been handled.
 *
 * @returns {FileQueueStore<T>} The store, ready to be read through `useSyncExternalStore`.
 */
export const createFileQueueStore = <T>(initial: FileQueueState<T>): FileQueueStore<T> => {
  let state = initial;
  const listeners = new Set<() => void>();

  const commit = (update: (current: FileQueueState<T>) => FileQueueState<T>): FileQueueState<T> => {
    const next = update(state);
    if (next !== state) {
      state = next;
      listeners.forEach(listener => listener());
    }
    return state;
  };
  return {
    commit,
    getSnapshot: () => state,
    subscribe: listener => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    transition: update => {
      const applied = update(state);
      if (applied === null) {
        return null;
      }
      commit(() => applied.state);
      return applied.item;
    },
  };
};
