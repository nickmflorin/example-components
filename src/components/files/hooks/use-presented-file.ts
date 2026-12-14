import type { ProgressTarget } from '../../../hooks/use-dampened-progress';

import { useDampenedProgress } from '../../../hooks/use-dampened-progress';
import * as types from '../types';

const EndedStates = [
  types.FileState.Complete,
  types.FileState.Failed,
  types.FileState.Unconfirmed,
] as const satisfies readonly types.FileState[];

type EndedState = (typeof EndedStates)[number];

const isEndedFile = <T>(file: types.FileQueueItem<T>): file is types.QueuedFile<T, EndedState> =>
  EndedStates.includes(file.state as EndedState);

/**
 * Returns the fraction a file's transfer reports, or null where the file has no bar to draw.
 *
 * A failed transfer reports where it stopped, because emptying the bar would claim the file never
 * started and filling it would claim it finished. An unconfirmed one reports a full bar, because
 * the send itself finished and only the store's answer did not arrive.
 */
const reportedFraction = <T>(file: types.FileQueueItem<T>): null | number => {
  switch (file.state) {
    case types.FileState.Complete:
    case types.FileState.Unconfirmed:
      return 1;
    case types.FileState.Confirmed:
    case types.FileState.Saved:
      return null;
    case types.FileState.Failed:
    case types.FileState.Transferring:
      return file.progress;
    case types.FileState.Pending:
      return 0;
  }
};

const progressTarget = <T>(file: types.FileQueueItem<T>): null | ProgressTarget => {
  const fraction = reportedFraction(file);
  return fraction === null ? null : { fraction, isTerminal: isEndedFile(file) };
};

/**
 * Returns the transfer a file that has ended is shown as until its bar catches up with it.
 *
 * It carries the drawn fraction rather than the reported one, so that anything reading progress off
 * the presented file agrees with the bar rather than with the report the bar is still walking
 * toward.
 */
const stillTransferring = <T>(
  file: types.QueuedFile<T, EndedState>,
  progress: number,
): types.TransferringFile => ({
  file: file.file,
  id: file.id,
  name: file.name,
  progress,
  size: file.size,
  state: types.FileState.Transferring,
});

export interface PresentedFile<T> {
  /**
   * The file as the tile shows it: the file itself once the bar has caught up with it, and the
   * transfer it was until then.
   */
  readonly file: types.FileQueueItem<T>;
  /**
   * The fraction the bar draws, or null for a file with no bar to draw.
   */
  readonly fraction: null | number;
}

/**
 * Returns the file a tile shows and the fraction its bar draws, from one source, so the two cannot
 * disagree.
 *
 * The bar walks toward what the file reports rather than jumping to it, which leaves a moment where
 * the file has ended and the bar has not yet said so. During that moment the tile keeps showing the
 * transfer (its tone, its mark, its controls) and the bar walks to the end alone. When it arrives,
 * every part of the tile switches to the outcome on the same frame.
 *
 * A file that had already ended when the tile mounted shows its outcome at once, because the walk
 * exists to show a transfer underway and there is none to show.
 */
export const usePresentedFile = <T>(file: types.FileQueueItem<T>): PresentedFile<T> => {
  const target = progressTarget(file);
  const progress = useDampenedProgress(target);
  return {
    file:
      isEndedFile(file) && !progress.isSettled ? stillTransferring(file, progress.fraction) : file,
    fraction: target === null ? null : progress.fraction,
  };
};
