import { useEffect, useRef, useState } from 'react';

import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

/**
 * Defines what a bar walks toward: how far the transfer reports it has got, and whether that report
 * is the last one it will make.
 */
export interface ProgressTarget {
  /**
   * The reported fraction, from 0 to 1.
   */
  readonly fraction: number;
  /**
   * Whether the transfer reporting the fraction has ended, however it ended, which makes the bar
   * walk at the closing pace instead of the transferring one.
   */
  readonly isTerminal: boolean;
}

export interface DampenedProgress {
  /**
   * The fraction to draw.
   */
  readonly fraction: number;
  /**
   * Whether the drawn fraction has reached a target that has ended. Until it has, whatever is drawn
   * beside the bar reads as though the transfer were still underway.
   */
  readonly isSettled: boolean;
}

/**
 * Defines the pace of one walk: how often the shown fraction advances, and the smallest and largest
 * share of the bar one advance covers.
 */
interface WalkPace {
  readonly intervalMs: number;
  readonly maxAdvance: number;
  readonly minAdvance: number;
}

/**
 * Defines the pace of a bar keeping up with a transfer that is still going.
 *
 * The step is drawn between the two bounds rather than fixed, so several files going at once do not
 * advance in lockstep and read as one animation rather than as several transfers.
 */
const TransferringPace: WalkPace = { intervalMs: 90, maxAdvance: 0.11, minAdvance: 0.03 };

/**
 * Defines the pace of a bar closing on a transfer that has already ended.
 *
 * Every tick the bar takes to close on an ended transfer is a tick the tile spends saying a send is
 * underway when it is not, so the step is roughly four times the transferring one.
 */
const ClosingPace: WalkPace = { intervalMs: 90, maxAdvance: 0.4, minAdvance: 0.12 };

/**
 * Defines how soon after a walk starts an ending may snap the bar to its fraction rather than walk
 * it there, in milliseconds.
 *
 * A server that refuses a file the moment the body arrives ends the transfer before the bar has
 * moved, and a walk starting then would draw a send the reader never saw happen, a red bar filling
 * toward a failure that already landed. Inside this window nothing has been shown yet, so the bar
 * goes straight to where the transfer stopped.
 */
const ImmediateEndMs = 150;

const stepToward = (current: number, fraction: number, pace: WalkPace): number =>
  current >= fraction
    ? current
    : Math.min(
        fraction,
        current + pace.minAdvance + Math.random() * (pace.maxAdvance - pace.minAdvance),
      );

/**
 * Returns a fraction that walks toward the reported one rather than jumping to it, and says when it
 * has arrived.
 *
 * An upload to a nearby api reports almost nothing and then reports completion, so a bar bound
 * straight to it fills in a single frame and disappears. The reader sees a flicker where the point
 * was to show that something is underway.
 *
 * The walk never runs backwards. A target below where the bar already stands, such as a retry
 * starting over after a failure partway, holds the bar where it is and resumes from there once the
 * transfer catches up, because a bar draining would claim bytes that arrived were taken back.
 *
 * A reader who asked for reduced motion gets the reported fraction at once, with no walk to arrive
 * and no window to wait out, because a wait that exists only to let the walk finish is a delay.
 *
 * @param {null | ProgressTarget} target
 *   The target the bar walks toward, or null to hold at the fraction already shown.
 */
export const useDampenedProgress = (target: null | ProgressTarget): DampenedProgress => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [shown, setShown] = useState(() => (target?.isTerminal ? target.fraction : 0));
  const walkStartedAt = useRef<null | number>(null);
  const fraction = target?.fraction ?? null;
  const isTerminal = target?.isTerminal ?? false;
  const drawn = prefersReducedMotion && fraction !== null ? Math.max(shown, fraction) : shown;
  const hasArrived = fraction !== null && drawn >= fraction;

  useEffect(() => {
    if (!isTerminal) {
      walkStartedAt.current = Date.now();
    }
  }, [isTerminal]);

  useEffect(() => {
    if (fraction === null || hasArrived) {
      return undefined;
    }
    const endedImmediately =
      isTerminal &&
      walkStartedAt.current !== null &&
      Date.now() - walkStartedAt.current < ImmediateEndMs;
    if (endedImmediately) {
      const snap = setTimeout(() => setShown(current => Math.max(current, fraction)), 0);
      return () => clearTimeout(snap);
    }
    const pace = isTerminal ? ClosingPace : TransferringPace;
    const advance = setInterval(
      () => setShown(current => stepToward(current, fraction, pace)),
      pace.intervalMs,
    );
    return () => clearInterval(advance);
  }, [fraction, hasArrived, isTerminal]);
  return { fraction: drawn, isSettled: isTerminal && hasArrived };
};
