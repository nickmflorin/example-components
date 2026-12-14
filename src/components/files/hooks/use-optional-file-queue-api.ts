import { use } from 'react';

import type { FileQueueApi } from './file-queue/use-file-queue';

import { FileQueueContext } from '../context';

/**
 * Returns the queue a control should act on, or null where there is neither one to act on.
 *
 * This is the form for a control that works with or without a queue behind it: a tile rendered
 * inside a provider offers its own dismiss and retry, and the same tile rendered on its own is
 * still a tile. Absence is an answer here rather than a wiring mistake, which is the whole of what
 * separates this from {@link useResolvedFileQueueApi}.
 *
 * @param {FileQueueApi<T>} [queue]
 *   The queue the caller supplied, or undefined to take the enclosing provider's.
 *
 * @returns {FileQueueApi<T> | null} The queue to act on, or null where there is none.
 */
export const useOptionalFileQueueApi = <T = unknown>(
  queue?: FileQueueApi<T>,
): FileQueueApi<T> | null => {
  const provided = use(FileQueueContext);
  if (queue !== undefined) {
    return queue;
  }
  /* A context created once at module scope cannot carry a per-provider type argument, so the queue
     is stored with `T` erased and recovered here from the consumer that names it. */
  return provided as FileQueueApi<T> | null;
};
