import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export type FileListContainerProps = ComponentProps<'ul'>;

export const FileListContainer: FC<FileListContainerProps> = props => (
  <ul {...props} className={cn('flex flex-col gap-2', props.className)} />
);
