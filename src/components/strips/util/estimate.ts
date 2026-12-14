import type { StripLayout } from './layout';
import type { StripStep } from './steps';

import { StripContent, StripOrientation } from './layout';

export interface StripItemEstimate {
  readonly hasCount: boolean;
  readonly hasIcon: boolean;
  readonly labelLength: number;
  readonly value?: string;
}

/**
 * Defines the pixel widths an estimate charges for each part of an item.
 *
 * A caller sets them slightly over what the parts measure (about 0.6em per character), so the first
 * paint steps down early rather than overflowing.
 */
export interface StripMetrics {
  readonly charWidthPx: number;
  readonly countWidthPx: number;
  readonly iconPx: number;
  /**
   * The border added to a step's padding when its edge is estimated.
   */
  readonly itemBorderPx?: number;
  readonly itemEdgePx: number;
  readonly itemGapPx: number;
  readonly partGapPx: number;
  readonly shellEdgePx: number;
}

interface EstimateItemWidthOptions {
  readonly content: StripContent;
  readonly metrics: StripMetrics;
}

const estimateItemWidth = (
  item: StripItemEstimate,
  { content, metrics }: EstimateItemWidthOptions,
): number => {
  const parts = [
    ...(item.hasIcon || content === StripContent.Icons ? [metrics.iconPx] : []),
    ...(content === StripContent.Labels ? [item.labelLength * metrics.charWidthPx] : []),
    ...(item.hasCount ? [metrics.countWidthPx] : []),
  ];
  return (
    parts.reduce((total, part) => total + part, 0) +
    Math.max(0, parts.length - 1) * metrics.partGapPx +
    2 * metrics.itemEdgePx
  );
};

interface EstimateStripSpanOptions {
  readonly metrics: StripMetrics;
  readonly orientation: StripOrientation;
}

const estimateStripSpan = (
  widths: readonly number[],
  { metrics, orientation }: EstimateStripSpanOptions,
): number => {
  const span =
    orientation === StripOrientation.Vertical
      ? Math.max(0, ...widths)
      : widths.reduce((total, width) => total + width, 0) +
        Math.max(0, widths.length - 1) * metrics.itemGapPx;
  return Math.ceil(span + 2 * metrics.shellEdgePx);
};

interface EstimateStripWidthOptions {
  readonly items: readonly StripItemEstimate[];
  readonly metrics: StripMetrics;
}

export const estimateStripWidth = (
  layout: StripLayout,
  { items, metrics }: EstimateStripWidthOptions,
): number =>
  estimateStripSpan(
    items.map(item => estimateItemWidth(item, { content: layout.content, metrics })),
    { metrics, orientation: layout.orientation },
  );

export const estimateStripStepWidth = (
  step: StripStep,
  { items, metrics }: EstimateStripWidthOptions,
): number => {
  if (step.hidden === undefined) {
    return estimateStripWidth(step.layout, { items, metrics });
  }
  const hidden = new Set(step.hidden);
  const stepMetrics =
    step.itemPaddingPx === undefined
      ? metrics
      : { ...metrics, itemEdgePx: step.itemPaddingPx + (metrics.itemBorderPx ?? 0) };
  const widths = [
    ...items.flatMap(item =>
      item.value !== undefined && hidden.has(item.value)
        ? []
        : [estimateItemWidth(item, { content: step.layout.content, metrics: stepMetrics })],
    ),
    ...(step.overflow === null
      ? []
      : [
          estimateItemWidth(step.overflow.estimate, {
            content: StripContent.Labels,
            metrics: stepMetrics,
          }),
        ]),
  ];
  return estimateStripSpan(widths, {
    metrics,
    orientation: step.isWrapped ? StripOrientation.Vertical : step.layout.orientation,
  });
};
