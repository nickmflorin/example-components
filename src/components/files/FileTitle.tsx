import type { ComponentProps, FC } from 'react';

import type * as types from './types';

import { cn } from '../../lib';

export interface FileTitleProps extends ComponentProps<'p'> {
  /**
   * The file the line names.
   *
   * Where the file is left off, the line says nothing of its own and carries only what the consumer
   * put in it.
   */
  readonly file?: types.FileQueueItem<unknown>;
}

export const FileTitle: FC<FileTitleProps> = ({ children, file, ...props }) => (
  <p {...props} className={cn('truncate text-sm font-semibold', props.className)}>
    {file?.name}
    {children}
  </p>
);
