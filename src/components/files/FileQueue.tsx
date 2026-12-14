import type { ReactElement, ReactNode } from 'react';
import { Children } from 'react';

import { AnimatePresence } from 'motion/react';

import type { FileListContainerProps } from './FileListContainer';
import type { FileTileProps } from './FileTile';
import type { FileQueueApi } from './hooks/file-queue/use-file-queue';
import type * as types from './types';

import { FileListContainer } from './FileListContainer';
import { FileTile } from './FileTile';
import { useResolvedFileQueueApi } from './hooks/use-resolved-file-queue-api';

export interface FileQueueProps<T = unknown>
  extends Omit<FileListContainerProps, 'children'>, Pick<FileTileProps, 'icon' | 'labels'> {
  /**
   * A callback invoked for each file the queue lists, rendering in place of the tile the queue
   * would otherwise draw.
   *
   * The element the callback returns is keyed on the file's id, which one file keeps for the life
   * of the page whatever state it passes through.
   */
  readonly children?: (file: types.FileQueueItem<T>) => ReactNode;
  readonly queue?: FileQueueApi<T>;
}

export const FileQueue = <T = unknown,>({
  children,
  icon,
  labels,
  queue,
  ...props
}: FileQueueProps<T>): null | ReactElement => {
  const resolved = useResolvedFileQueueApi<T>(queue);
  if (resolved.items.length === 0) {
    return null;
  }
  return (
    <FileListContainer {...props}>
      <AnimatePresence initial={false}>
        {children === undefined
          ? resolved.items.map(file => (
              <FileTile
                file={file}
                icon={icon}
                key={file.id}
                labels={labels}
                onDismiss={() => resolved.dismiss(file.id)}
                onRetry={() => resolved.retry(file.id)}
              />
            ))
          : Children.toArray(resolved.items.map(file => children(file)))}
      </AnimatePresence>
    </FileListContainer>
  );
};
