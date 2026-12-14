import type { FileQueueApi } from './file-queue/use-file-queue';

import { useOptionalFileQueueApi } from './use-optional-file-queue-api';

/**
 * Returns the queue a control must act on: the one it was handed, or the one in context.
 *
 * A control that can render without a queue at all takes {@link useOptionalFileQueueApi} instead.
 * The throw here is for the controls that cannot: a dropzone with nothing to enqueue onto, or a
 * list with nothing to list, is a wiring mistake reported where the mistake is.
 *
 * @param {FileQueueApi<T>} [queue]
 *   The queue the caller supplied, or undefined to take the enclosing provider's.
 *
 * @throws {Error} If no queue was supplied and there is no {@link FileQueueProvider} above.
 */
export const useResolvedFileQueueApi = <T = unknown>(queue?: FileQueueApi<T>): FileQueueApi<T> => {
  const resolved = useOptionalFileQueueApi<T>(queue);
  if (resolved === null) {
    throw new Error('A file queue control requires a `queue` prop or a FileQueueProvider');
  }
  return resolved;
};
