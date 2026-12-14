import type { StripItemEstimate } from './estimate';
import type { StripLayout } from './layout';

export interface StripOverflowSlot {
  readonly estimate: StripItemEstimate;
  readonly isActiveInside: boolean;
}

export interface StripLadderStep {
  readonly hidden?: never;
  readonly isCollapsed?: never;
  readonly isWrapped?: never;
  readonly itemPaddingPx?: never;
  readonly layout: StripLayout;
  readonly overflow?: never;
}

export interface StripOverflowStep {
  readonly hidden: readonly string[];
  /**
   * Whether the whole strip collapses into one dropdown at this step.
   */
  readonly isCollapsed?: boolean;
  readonly isWrapped: boolean;
  /**
   * The horizontal padding in pixels row items and the More trigger take at this step.
   */
  readonly itemPaddingPx?: number;
  readonly layout: StripLayout;
  readonly overflow: null | StripOverflowSlot;
}

/**
 * Defines a step a strip tries: a ladder step or an overflow step.
 */
export type StripStep = StripLadderStep | StripOverflowStep;

export type StripSteps = readonly [StripStep, ...StripStep[]];

/**
 * Narrows a step to one that names tabs hidden in the More menu.
 */
export const isStripOverflowStep = (step: StripStep): step is StripOverflowStep =>
  step.hidden !== undefined;
