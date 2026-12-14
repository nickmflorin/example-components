import type { ReactElement, ReactNode } from 'react';

import type { FileQueueOptions } from '../hooks/file-queue/use-file-queue';

import { FileQueueContext } from '../context';
import { useFileQueue } from '../hooks/file-queue/use-file-queue';

export interface FileQueueProviderProps<T> extends FileQueueOptions<T> {
  readonly children: ReactNode;
}

export const FileQueueProvider = <T,>({
  children,
  ...options
}: FileQueueProviderProps<T>): ReactElement => {
  const queue = useFileQueue<T>(options);
  return <FileQueueContext value={queue}>{children}</FileQueueContext>;
};
