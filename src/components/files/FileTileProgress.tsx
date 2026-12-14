import type { FC, ReactNode } from 'react';
import { useId } from 'react';

import { AnimatePresence, m } from 'motion/react';

import type { ProgressBarProps } from '../indicators/ProgressBar';
import type { HTMLMotionProps } from 'motion/react';

import { usePrefersReducedMotion } from '../../hooks/use-prefers-reduced-motion';
import { cn } from '../../lib';
import { MotionProvider } from '../animation/MotionProvider';
import { ProgressBar } from '../indicators/ProgressBar';

import { ProgressExitSeconds } from './tile-motion';
import * as types from './types';

export interface FileTileProgressProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  readonly file: types.FileQueueItem<unknown>;
  /**
   * The fraction the bar draws, which is walked toward what the file reports rather than read off
   * it, so the tile can hold an outcome back until the bar has arrived at it. Null draws no bar at
   * all, which is what a file with no transfer on the page (stored or confirmed) has to show.
   */
  readonly fraction: null | number;
  readonly label?: ReactNode;
}

/**
 * Defines the tone each state fills its bar in, so the bar and the mark report one outcome rather
 * than two.
 */
const StateTones: Record<types.FileState, NonNullable<ProgressBarProps['tone']>> = {
  [types.FileState.Complete]: 'success',
  [types.FileState.Confirmed]: 'primary',
  [types.FileState.Failed]: 'destructive',
  [types.FileState.Pending]: 'primary',
  [types.FileState.Saved]: 'primary',
  [types.FileState.Transferring]: 'primary',
  [types.FileState.Unconfirmed]: 'primary',
};

export const FileTileProgress: FC<FileTileProgressProps> = ({
  file,
  fraction,
  label,
  ...props
}) => {
  const labelId = useId();
  const prefersReducedMotion = usePrefersReducedMotion();
  return (
    <MotionProvider>
      <AnimatePresence initial={false}>
        {fraction === null ? null : (
          <m.div
            exit={{ opacity: 0 }}
            key='progress'
            transition={{ duration: prefersReducedMotion ? 0 : ProgressExitSeconds }}
            {...props}
            className={cn('pointer-events-none', props.className)}
          >
            <span className='sr-only' id={labelId}>
              {label}
            </span>
            <ProgressBar
              aria-labelledby={labelId}
              className='h-1 bg-foreground/15'
              fraction={fraction}
              tone={StateTones[file.state]}
            />
          </m.div>
        )}
      </AnimatePresence>
    </MotionProvider>
  );
};
