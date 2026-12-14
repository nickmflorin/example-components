import type { FC, ReactNode } from 'react';
import { Children } from 'react';

import { RotateCcw, X } from 'lucide-react';

import type { FileDescriptionProps } from './FileDescription';
import type { FileListItemProps } from './FileListItem';
import type { FileTileStatusProps } from './FileTileStatus';
import type { IconSource } from '../../lib/icons';

import { cn } from '../../lib';
import { slotNode } from '../../lib/react/slot';
import { Tooltip, TooltipContent, TooltipTrigger } from '../floating';

import { FileActionButton } from './FileActionButton';
import { FileDescription } from './FileDescription';
import { FileListItem } from './FileListItem';
import { FileTileMark } from './FileTileMark';
import { FileTileProgress } from './FileTileProgress';
import { FileTileStatus } from './FileTileStatus';
import { FileTitle } from './FileTitle';
import { useOptionalFileQueueApi } from './hooks/use-optional-file-queue-api';
import { usePresentedFile } from './hooks/use-presented-file';
import * as types from './types';

export interface FileTileProps
  extends
    Omit<FileListItemProps, 'children' | 'title'>,
    Pick<FileDescriptionProps, 'time'>,
    Pick<FileTileStatusProps, 'children' | 'file' | 'labels'> {
  readonly actions?: readonly ReactNode[];
  readonly description?: ReactNode;
  readonly icon?: IconSource;
  readonly onDismiss?: () => void;
  readonly onRetry?: () => void;
  readonly title?: ReactNode;
}

export const FileTile: FC<FileTileProps> = ({
  actions,
  children,
  description,
  file,
  icon,
  labels,
  onDismiss,
  onRetry,
  time,
  title,
  ...props
}) => {
  const queue = useOptionalFileQueueApi();
  const presented = usePresentedFile(file);
  const dismiss = onDismiss ?? (queue === null ? undefined : () => queue.dismiss(file.id));
  const retry = onRetry ?? (queue === null ? undefined : () => queue.retry(file.id));

  const controls = [
    ...Children.toArray(actions),
    ...(presented.file.state === types.FileState.Failed
      ? [
          <Tooltip key='retry'>
            <TooltipTrigger asChild>
              <FileActionButton icon={RotateCcw} onClick={retry} type='button'>
                <span className='sr-only'>{labels?.retry}</span>
              </FileActionButton>
            </TooltipTrigger>
            <TooltipContent>{labels?.retry}</TooltipContent>
          </Tooltip>,
          <Tooltip key='dismiss'>
            <TooltipTrigger asChild>
              <FileActionButton color='danger' icon={X} onClick={dismiss} type='button'>
                <span className='sr-only'>{labels?.dismiss}</span>
              </FileActionButton>
            </TooltipTrigger>
            <TooltipContent>{labels?.dismiss}</TooltipContent>
          </Tooltip>,
        ]
      : []),
  ];
  return (
    <FileListItem
      {...props}
      className={cn('relative flex flex-row items-start gap-1', props.className)}
      data-state={presented.file.state}
    >
      <FileTileMark file={presented.file} icon={icon} />
      <div className='flex min-w-0 grow flex-col gap-2'>
        <div className='flex flex-col gap-3'>
          <div className='flex flex-col gap-0.5'>
            <div className='flex flex-row items-center gap-4'>
              <div className='flex min-w-0 grow [&>:first-child]:leading-6.5'>
                {slotNode(title, 'title', FileTitle) ?? <FileTitle file={presented.file} />}
              </div>
              {controls.length === 0 ? null : (
                <div className='flex shrink-0 items-center gap-1'>{controls}</div>
              )}
            </div>
            {slotNode(description, 'description', FileDescription) ?? (
              <FileDescription file={presented.file} time={time} />
            )}
          </div>
          <FileTileProgress
            className='max-w-[min(500px,100%)]'
            file={presented.file}
            fraction={presented.fraction}
            label={labels?.progress}
          />
        </div>
        <FileTileStatus file={file} labels={labels}>
          {children}
        </FileTileStatus>
      </div>
    </FileListItem>
  );
};
