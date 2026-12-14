import { use } from 'react';

import type { FileQueueApi } from './file-queue/use-file-queue';

import { FileQueueContext } from '../context';

/**
 * Reads the queue the enclosing provider is running.
 *
 * @throws {Error} If called outside a {@link FileQueueProvider}.
 */
export const useFileQueueApi = (): FileQueueApi<unknown> => {
  const queue = use(FileQueueContext);
  if (queue === null) {
    throw new Error('useFileQueueApi requires a FileQueueProvider');
  }
  return queue;
};
