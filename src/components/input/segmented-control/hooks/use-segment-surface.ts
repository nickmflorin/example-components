import type { CSSProperties } from 'react';

import { ControlSize } from '../../../../appearance/enums';
import {
  ControlHeightClasses,
  ControlInsetClasses,
  ControlLeadingClasses,
} from '../../../../appearance/sizes';
import { cn } from '../../../../lib';
import { StripItemState } from '../../../strips/util/item-states';
import { optimizedStripItemPadding } from '../../../strips/util/item-widths';
import { useSegmentedControl } from '../context';

const SegmentBoxClasses = cn(
  'inline-flex grow items-center justify-center gap-1.5 rounded-md',
  'outline-1 outline-solid outline-offset-[-1px] outline-transparent px-3',
  'text-[13px] font-medium transition-colors',
);

/**
 * Defines the taller height each control size takes on a coarse pointer.
 *
 * A thumb needs a larger touch target than a fine pointer does, so each size steps up the scale.
 * `xl` has no larger member, so it stays.
 */
const SegmentCoarseHeightClasses = {
  [ControlSize.Lg]: 'pointer-coarse:h-control-xl',
  [ControlSize.Md]: 'pointer-coarse:h-control-xl',
  [ControlSize.Sm]: 'pointer-coarse:h-control-lg',
  [ControlSize.Xl]: 'pointer-coarse:h-control-xl',
  [ControlSize.Xs]: 'pointer-coarse:h-control-md',
  [ControlSize.XsPlus]: 'pointer-coarse:h-control-lg',
  [ControlSize.Xxs]: 'pointer-coarse:h-control-sm',
} as const satisfies Record<`${ControlSize}`, string>;

const SegmentPaddingPx = 10;

const CountedSegmentTrailingPaddingPx = 8;

interface SegmentPaddingArgs {
  readonly count?: number;
  readonly label: string;
  readonly longestLabelLength?: number;
}

/**
 * Computes a segment's leading and trailing padding from how much shorter its label is than the
 * longest in the control.
 *
 * Character counts stand in for widths so the padding is the same on the server as in the browser.
 * Measuring the rendered label would leave the first paint at one width and the hydrated page at
 * another.
 *
 * @returns {CSSProperties | undefined}
 *   The padding, or undefined where the segment keeps the uniform padding its class carries.
 */
const segmentPadding = ({
  count,
  label,
  longestLabelLength,
}: SegmentPaddingArgs): CSSProperties | undefined => {
  if (count === undefined && longestLabelLength === undefined) {
    return undefined;
  }
  return optimizedStripItemPadding({
    labelLength: label.length,
    leadingPx: SegmentPaddingPx,
    longestLabelLength: longestLabelLength ?? label.length,
    trailingPx: count === undefined ? SegmentPaddingPx : CountedSegmentTrailingPaddingPx,
  });
};

interface SegmentStateArgs {
  readonly isControlDisabled: boolean;
  readonly isSegmentDisabled: boolean;
  readonly isSelected: boolean;
}

const segmentStateClasses = ({
  isControlDisabled,
  isSegmentDisabled,
  isSelected,
}: SegmentStateArgs): string => {
  if (!isControlDisabled && !isSegmentDisabled) {
    return cn({ 'font-semibold': isSelected });
  }
  return cn(
    { 'font-semibold': isSelected },
    isControlDisabled ? 'cursor-not-allowed' : 'cursor-default',
  );
};

/**
 * Computes the strip state a segment renders.
 *
 * A withheld segment that holds the control's value stays selected, because the control still has
 * to say which choice is in force while it refuses to take another.
 */
const segmentItemStateOf = ({
  isControlDisabled,
  isSegmentDisabled,
  isSelected,
}: SegmentStateArgs): StripItemState => {
  if (isSelected) {
    return StripItemState.Selected;
  }
  return isControlDisabled || isSegmentDisabled ? StripItemState.Withheld : StripItemState.Idle;
};

export interface SegmentSurface {
  /**
   * The segment's whole class list, resolved for the state it is in and merged with the caller's.
   */
  readonly className: string;
  /**
   * Whether the segment holds the value the control is set to.
   */
  readonly isSelected: boolean;
  /**
   * Whether the segment cannot be chosen, because it was switched off itself or the control was.
   */
  readonly isWithheld: boolean;
  readonly state: StripItemState;
  /**
   * The segment's inline style, carrying the padding the control's width optimization computed.
   */
  readonly style: CSSProperties | undefined;
}

export interface UseSegmentSurfaceParams {
  readonly className?: string;
  readonly count?: number;
  readonly isDisabled?: boolean;
  readonly label?: string;
  readonly style?: CSSProperties;
  readonly value: string;
}

export const useSegmentSurface = ({
  className,
  count,
  isDisabled = false,
  label,
  style,
  value,
}: UseSegmentSurfaceParams): SegmentSurface => {
  const control = useSegmentedControl();
  const isSelected = control.value === value;
  const padding =
    label === undefined || control.isEqual || control.isIconOnly
      ? undefined
      : segmentPadding({
          count,
          label: control.labelsByValue.get(value) ?? label,
          longestLabelLength: control.longestLabelLength,
        });
  return {
    className: cn(
      SegmentBoxClasses,
      ControlHeightClasses[control.size],
      ControlInsetClasses[control.size],
      ControlLeadingClasses[control.size],
      SegmentCoarseHeightClasses[control.size],
      { 'basis-0': control.isEqual },
      segmentStateClasses({
        isControlDisabled: control.isDisabled,
        isSegmentDisabled: isDisabled,
        isSelected,
      }),
      className,
    ),
    isSelected,
    isWithheld: isDisabled || control.isDisabled,
    state: segmentItemStateOf({
      isControlDisabled: control.isDisabled,
      isSegmentDisabled: isDisabled,
      isSelected,
    }),
    style: padding === undefined ? style : { ...padding, ...style },
  };
};
