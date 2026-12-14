import type { ComponentProps, FC, ReactElement, ReactNode } from 'react';

import { cn } from '../../lib';

import { StatusEnterDelaySeconds, StatusEnterSeconds } from './tile-motion';
import * as types from './types';

/**
 * Renders the region a stored file's own content fades into.
 *
 * The fade is gated behind `motion-safe:`, so a reader who asked for less motion has the content
 * from first paint. The two timings ride as inline longhands rather than utilities because the
 * delay is derived from the bar's exit, and a class name assembled from a constant is one the
 * stylesheet never emits.
 */
const FileTileStatusContainer: FC<ComponentProps<'div'>> = ({ className, style, ...props }) => (
  <div
    {...props}
    className={cn(
      'flex flex-col justify-center pt-1',
      'motion-safe:animate-in motion-safe:fade-in motion-safe:fill-mode-backwards',
      className,
    )}
    style={{
      ...style,
      animationDelay: `${StatusEnterDelaySeconds}s`,
      animationDuration: `${StatusEnterSeconds}s`,
    }}
  />
);

/**
 * Defines what a file's own states have to say, which the kit holds none of.
 *
 * Every one takes a node rather than a string, so a consumer hands over its dictionary's entry
 * directly instead of flattening it to text first. The three that name a control reach assistive
 * technology through an element rather than an `aria-label`, which is what lets them be nodes at
 * all, because an ARIA attribute takes a string and nothing else.
 */
export interface FileTileLabels {
  /**
   * The text a landed file is announced as.
   *
   * The text is not drawn: a file that lands says so with its mark and with the bar draining out
   * from under it, and a line of text appearing for a second and then leaving would move every row
   * beneath it twice. A reader who cannot see either of those gets the announcement instead.
   */
  readonly completed?: ReactNode;
  readonly dismiss?: ReactNode;
  readonly progress?: ReactNode;
  readonly retry?: ReactNode;
}

export interface FileTileStatusProps extends ComponentProps<'div'> {
  readonly file: types.FileQueueItem<unknown>;
  readonly labels?: FileTileLabels;
}

export const FileTileStatus: FC<FileTileStatusProps> = ({
  children,
  file,
  labels,
  ...props
}): null | ReactElement => {
  switch (file.state) {
    case types.FileState.Complete:
      return (
        <span aria-live='polite' className='sr-only' role='status'>
          {labels?.completed}
        </span>
      );
    case types.FileState.Confirmed:
    case types.FileState.Saved:
      return children === undefined ? null : (
        <FileTileStatusContainer {...props}>{children}</FileTileStatusContainer>
      );
    case types.FileState.Failed:
      return (
        <span aria-live='assertive' className='sr-only' role='alert'>
          {file.error}
        </span>
      );
    case types.FileState.Pending:
    case types.FileState.Transferring:
    case types.FileState.Unconfirmed:
      return null;
  }
};
