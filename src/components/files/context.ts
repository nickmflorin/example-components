import { createContext } from 'react';

import type { FileQueueApi } from './hooks/file-queue/use-file-queue';

/**
 * Defines the context a {@link FileQueueProvider} publishes its {@link FileQueueApi} through,
 * holding null outside every provider.
 */
export const FileQueueContext = createContext<FileQueueApi<unknown> | null>(null);
