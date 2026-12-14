import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../lib';
import { Time } from '../localization/Time';

import { FileSizeText } from './FileSizeText';
import * as types from './types';

export interface FileDescriptionProps extends ComponentProps<'p'> {
  /**
   * The file the line describes.
   *
   * Where the file is left off, the line says nothing of its own and carries only what the consumer
   * put in it.
   */
  readonly file?: types.FileQueueItem<unknown>;
  readonly time?: ReactNode;
}

/**
 * Renders what is said about a file beneath its name.
 *
 * The instant renders in the zone it arrived in, because a kit component cannot reach whatever a
 * consumer knows about its reader. A surface that knows its reader's zone renders the same instant
 * itself and hands it over as `time`, which stands where the kit's own would have.
 */
export const FileDescription: FC<FileDescriptionProps> = ({ children, file, time, ...props }) => (
  <p
    {...props}
    className={cn(
      'flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-muted-foreground font-medium',
      props.className,
    )}
  >
    {file === undefined ? null : <FileSizeText size={{ unit: 'b', value: file.size }} />}
    {time ??
      (file !== undefined && types.isStoredFile(file) ? <Time value={file.uploadedAt} /> : null)}
    {children}
  </p>
);
