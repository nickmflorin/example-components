import type { ComponentProps, FC } from 'react';
import { useMemo } from 'react';

import type { StripMetrics } from '../../strips/util/estimate';
import type { StripLayoutProps, StripStretchProps } from '../../strips/util/layout';

import { ControlSize } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { useFieldControl } from '../../forms/hooks/use-field-control';
import { useStripLayout } from '../../strips/hooks';
import { StripFrame } from '../../strips/StripFrame';
import { StripShell } from '../../strips/StripShell';
import { stripListClasses } from '../../strips/util/classes';
import { stripItemPropsOf } from '../../strips/util/item-estimates';
import { StripItemWidth } from '../../strips/util/item-widths';
import { LabelledRowStripLayout } from '../../strips/util/layout';

import { SegmentedControlProvider } from './context';

const SegmentMetrics = {
  charWidthPx: 7.8,
  countWidthPx: 16,
  iconPx: 12,
  itemEdgePx: 13,
  itemGapPx: 2,
  partGapPx: 8,
  shellEdgePx: 5,
} as const satisfies StripMetrics;

interface SegmentedControlOwnProps extends Omit<ComponentProps<'div'>, 'aria-label'> {
  readonly 'aria-label': string;
  /**
   * Whether the whole control is switched off, for a choice that does not apply right now.
   *
   * @default false
   */
  readonly isDisabled?: boolean;
  /**
   * Every label the control holds, which is what the optimization measures against. A control whose
   * segments are icons, or whose widths are left alone, leaves it out.
   */
  readonly labels?: readonly string[];
  /**
   * The handler invoked with the pressed segment's value. A control that navigates leaves it unset
   * and gives each segment a destination instead.
   */
  readonly onValueChange?: (value: string) => void;
  /**
   * The width each segment is drawn at, as a {@link StripItemWidth}.
   *
   * @default 'natural'
   */
  readonly segmentWidths?: StripItemWidth;
  /**
   * The size every segment is drawn at, from the control size scale.
   *
   * @default 'sm'
   */
  readonly size?: `${ControlSize}`;
  /**
   * The value of the segment that is selected, or undefined while none is.
   */
  readonly value?: string;
}

export type SegmentedControlProps = SegmentedControlOwnProps & StripLayoutProps & StripStretchProps;

export const SegmentedControl: FC<SegmentedControlProps> = ({
  className,
  isDisabled = false,
  isWrapEnabled = false,
  labels,
  layout = LabelledRowStripLayout,
  onValueChange,
  segmentWidths = StripItemWidth.Natural,
  size,
  stretchDistribution,
  stretchFrom,
  value,
  ...props
}) => {
  const control = useFieldControl({ ...props, size });
  const resolvedSize = control.size ?? ControlSize.Sm;
  const items = useMemo(() => stripItemPropsOf(props.children), [props.children]);
  const [strip, attachFrame] = useStripLayout({
    items,
    labels,
    ladder: layout,
    metrics: SegmentMetrics,
    stretchDistribution,
    stretchFrom,
    widths: segmentWidths,
  });
  const context = useMemo(
    () => ({
      isDisabled,
      isEqual: strip.isEqual,
      isIconOnly: strip.isIconOnly,
      labelsByValue: strip.labelsByValue,
      longestLabelLength: strip.longestLabelLength,
      onValueChange,
      size: resolvedSize,
      value,
    }),
    [
      isDisabled,
      onValueChange,
      resolvedSize,
      strip.isEqual,
      strip.isIconOnly,
      strip.labelsByValue,
      strip.longestLabelLength,
      value,
    ],
  );
  return (
    <SegmentedControlProvider value={context}>
      <StripFrame attach={attachFrame} fitting={strip.state.fitting}>
        <StripShell
          {...props}
          aria-describedby={control['aria-describedby']}
          aria-disabled={isDisabled ? 'true' : undefined}
          aria-labelledby={control['aria-labelledby']}
          className={cn(
            'items-center',
            stripListClasses(strip.state, { isWrapEnabled }),
            strip.isEqual ? 'flex w-full' : 'inline-flex',
            { 'cursor-not-allowed': isDisabled },
            className,
          )}
          data-control-size={control['data-control-size']}
          data-strip-list
          id={control.id}
          role='group'
        />
      </StripFrame>
    </SegmentedControlProvider>
  );
};
