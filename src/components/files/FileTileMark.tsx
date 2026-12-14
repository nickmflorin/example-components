import type { FC } from 'react';

import { CircleAlert, CircleCheck, CircleDashed, FileText, LoaderCircle } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';

import type { IconSource } from '../../lib/icons';

import { usePrefersReducedMotion } from '../../hooks/use-prefers-reduced-motion';
import { cn } from '../../lib';
import { MotionProvider } from '../animation/MotionProvider';
import { SharedTooltipTrigger } from '../floating';
import { Icon } from '../icons/Icon';

import * as types from './types';

export interface FileTileMarkProps {
  readonly file: types.FileQueueItem<unknown>;
  readonly icon?: IconSource;
}

const StateIcons: Record<types.FileState, IconSource> = {
  [types.FileState.Complete]: CircleCheck,
  [types.FileState.Confirmed]: FileText,
  [types.FileState.Failed]: CircleAlert,
  [types.FileState.Pending]: LoaderCircle,
  [types.FileState.Saved]: FileText,
  [types.FileState.Transferring]: LoaderCircle,
  [types.FileState.Unconfirmed]: CircleDashed,
};

/**
 * Defines the treatment each state's mark takes.
 *
 * Only a verified outcome is tinted. A file on its way is doing what the reader asked for and says
 * so by turning, so tinting it too would leave the tile with nothing left to say at the moment
 * something actually goes wrong. An unconfirmed file takes no tint for the opposite reason: its
 * bytes are stored and nothing has gone wrong, but no record came back to justify a green mark.
 */
const StateMarkClasses: Record<types.FileState, string> = {
  [types.FileState.Complete]: 'text-success-indicator/80',
  [types.FileState.Confirmed]: 'text-muted-foreground',
  [types.FileState.Failed]: 'text-destructive/80',
  [types.FileState.Pending]: 'animate-spin text-muted-foreground',
  [types.FileState.Saved]: 'text-muted-foreground',
  [types.FileState.Transferring]: 'animate-spin text-muted-foreground',
  [types.FileState.Unconfirmed]: 'text-muted-foreground',
};

/**
 * Defines which mark each state draws, which is what the crossfade is keyed on rather than the
 * state itself.
 *
 * Pending and Transferring share one entry deliberately: both turn, and keying on the state would
 * swap one spinner for an identical spinner, dropping the rotation back to its first frame in the
 * middle of a transfer. Confirmed and Saved share one for the same reason: both draw the stored
 * mark, and a stored row is what a confirmed row has become.
 */
const MarkKeys: Record<types.FileState, string> = {
  [types.FileState.Complete]: 'complete',
  [types.FileState.Confirmed]: 'stored',
  [types.FileState.Failed]: 'failed',
  [types.FileState.Pending]: 'transfer',
  [types.FileState.Saved]: 'stored',
  [types.FileState.Transferring]: 'transfer',
  [types.FileState.Unconfirmed]: 'unconfirmed',
};

/**
 * Defines which states report an outcome, and so earn the turn of attention the wiggle is.
 *
 * A file arriving at rest is not an outcome. Only a mark that replaces another one is reporting
 * that something has happened, which is why this pairs with the enter animation rather than
 * standing on its own.
 *
 * An unconfirmed file is excluded on its own terms: the wiggle exists to say a transfer resolved
 * one way or the other, and that is precisely what an unconfirmed file cannot say.
 */
const MarkReportsOutcome: Record<types.FileState, boolean> = {
  [types.FileState.Complete]: true,
  [types.FileState.Confirmed]: false,
  [types.FileState.Failed]: true,
  [types.FileState.Pending]: false,
  [types.FileState.Saved]: false,
  [types.FileState.Transferring]: false,
  [types.FileState.Unconfirmed]: false,
};

/**
 * Defines the rotations the wiggle passes through, in degrees.
 */
const WiggleRotations = [0, -12, 9, -6, 3, 0];

const WiggleSeconds = 0.55;

const CrossfadeSeconds = 0.18;

const MarkBoxClasses = 'relative flex size-6.5 shrink-0 items-center justify-center';

export const FileTileMark: FC<FileTileMarkProps> = ({ file, icon = StateIcons[file.state] }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isReportingOutcome = MarkReportsOutcome[file.state] && !prefersReducedMotion;
  const mark = <Icon className={cn('size-4', StateMarkClasses[file.state])} icon={icon} />;
  return (
    <span
      aria-hidden={file.state !== types.FileState.Failed || undefined}
      className={MarkBoxClasses}
    >
      <MotionProvider>
        <AnimatePresence initial={false}>
          <m.span
            animate={{ opacity: 1, rotate: isReportingOutcome ? WiggleRotations : 0 }}
            className='absolute inset-0 flex items-center justify-center'
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key={MarkKeys[file.state]}
            transition={{
              opacity: { duration: prefersReducedMotion ? 0 : CrossfadeSeconds },
              rotate: { duration: WiggleSeconds },
            }}
          >
            {file.state === types.FileState.Failed ? (
              <SharedTooltipTrigger label={file.error}>
                <button
                  aria-label={file.error}
                  className='flex size-full items-center justify-center rounded-sm outline-none'
                  type='button'
                >
                  {mark}
                </button>
              </SharedTooltipTrigger>
            ) : (
              mark
            )}
          </m.span>
        </AnimatePresence>
      </MotionProvider>
    </span>
  );
};
