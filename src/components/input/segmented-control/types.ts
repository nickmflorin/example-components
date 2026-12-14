import type { CSSProperties, ReactNode } from 'react';

import type { IconSource } from '../../../lib/icons';

export interface SegmentBaseProps {
  /**
   * The segment's accessible name, for a segment whose content is an icon.
   */
  readonly 'aria-label'?: string;
  readonly className?: string;
  /**
   * Whether this segment alone is switched off, for a choice that would list nothing.
   *
   * @default false
   */
  readonly isDisabled?: boolean;
  readonly style?: CSSProperties;
  /**
   * The choice this segment selects, which the control compares against its own value.
   */
  readonly value: string;
}

interface SegmentLabelledProps {
  readonly children?: never;
  /**
   * The number of records the segment would list, drawn beside its label. A segment whose count
   * could not be read leaves it out rather than drawing an empty slot beside the label.
   */
  readonly count?: number;
  /**
   * The mark drawn before the label, for a choice a reader also meets somewhere else. A segment
   * showing one carries the same mark that choice wears wherever else it appears.
   */
  readonly icon?: IconSource;
  /**
   * Whether the segment holds the width of its widest state: the label at the weight a selected
   * segment wears, beside a two-digit count.
   *
   * @default false
   */
  readonly isWidthStabilizationEnabled?: boolean;
  readonly label: string;
}

interface SegmentComposedProps {
  readonly children: ReactNode;
  readonly count?: never;
  readonly icon?: never;
  readonly isWidthStabilizationEnabled?: never;
  readonly label?: never;
}

/**
 * Defines what a segment draws, which settles whether the control can measure it.
 */
export type SegmentContentProps = SegmentComposedProps | SegmentLabelledProps;

export type SegmentProps = SegmentBaseProps & SegmentContentProps;
