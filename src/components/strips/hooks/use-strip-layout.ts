import { useEffect, useEffectEvent, useId, useMemo, useState } from 'react';

import type { StripItemEstimate, StripMetrics } from '../util/estimate';
import type { StripItemProps } from '../util/item-estimates';
import type { StripLadder, StripLayout, StripStretchProps } from '../util/layout';
import type { StripStep, StripSteps } from '../util/steps';
import type { FittedStripStep, FittedStripSteps } from '../util/style-sheet';

import { isStripIconOnly } from '../util/classes';
import { estimateStripStepWidth } from '../util/estimate';
import { stripItemEstimates, stripItemLabels } from '../util/item-estimates';
import { longestStripLabelLength, StripItemWidth } from '../util/item-widths';
import { stripLadderSteps, StripOrientation } from '../util/layout';
import { isStripOverflowStep } from '../util/steps';
import {
  fittingStripStep,
  isStripStretchedAt,
  stripLayoutStyleSheet,
  StripMeasuringAttribute,
  stripStretchStyleSheet,
} from '../util/style-sheet';

export interface StripFitting {
  /**
   * Whether the strip's style sheet owns its layout, as against only stretching it.
   *
   * A single overflow step also gets a sheet, because a rail whose row steps all filter out would
   * otherwise render with no sheet, so its always-in-More tabs would show inline and its fallback
   * would never apply.
   */
  readonly hasLayoutRules: boolean;
  readonly instance: string;
  readonly styleSheet: string;
}

/**
 * Defines the callback that attaches a strip's frame element to its layout.
 *
 * The callback is a value of its own, apart from the state render reads, because React's
 * `react-hooks/refs` rule otherwise treats the whole object holding it as a ref and flags every
 * read of that object's other fields during render.
 */
export type StripFrameAttacher = (element: HTMLElement | null) => void;

/**
 * Defines the layout a strip resolved to, and the fitting that corrects it in the browser.
 *
 * A strip with a ladder has no layout until it is measured, because the server cannot know which
 * step the CSS picked.
 */
export type StripLayoutState =
  | { readonly fitting: null; readonly layout: StripLayout }
  | { readonly fitting: StripFitting; readonly layout: null | StripLayout };

interface StripObservation {
  readonly activeIndex: number;
  readonly layout: StripLayout;
  readonly signature: string;
  readonly widths: ReadonlyMap<number, number>;
}

interface EstimatedStripStep {
  readonly estimate: number;
  readonly step: StripStep;
}

/**
 * Fits each strip step's width, calibrating an unmeasured step by the nearest measured step rather
 * than by one ratio.
 *
 * A single ratio taken from the widest measured step would put neighboring thresholds out of order,
 * and the style sheet would then drop whole steps.
 */
const fitStripSteps = (
  [first, ...rest]: readonly [EstimatedStripStep, ...EstimatedStripStep[]],
  measured: ReadonlyMap<number, number>,
): FittedStripSteps => {
  const ratios = [first, ...rest].flatMap((estimated, index) => {
    const width = measured.get(index);
    return width === undefined ? [] : [{ index, ratio: width / estimated.estimate }];
  });

  const calibrationAt = (index: number): number =>
    ratios.reduce<(typeof ratios)[number] | null>(
      (nearest, entry) =>
        nearest === null || Math.abs(entry.index - index) < Math.abs(nearest.index - index)
          ? entry
          : nearest,
      null,
    )?.ratio ?? 1;

  const fit = ({ estimate, step }: EstimatedStripStep, index: number): FittedStripStep => ({
    ...step,
    width: measured.get(index) ?? Math.ceil(estimate * calibrationAt(index)),
  });
  return [fit(first, 0), ...rest.map((estimated, index) => fit(estimated, index + 1))];
};

const naturalStripWidthOf = (frame: HTMLElement, list: HTMLElement): number => {
  frame.setAttribute(StripMeasuringAttribute, '');
  const width = list.scrollWidth;
  frame.removeAttribute(StripMeasuringAttribute);
  return width;
};

const stepSignatureOf = (step: StripStep): string =>
  [
    `${step.layout.content}.${step.layout.orientation}`,
    ...(step.hidden === undefined
      ? []
      : [
          step.hidden.join('+'),
          String(step.isWrapped),
          String(step.overflow !== null),
          String(step.isCollapsed ?? false),
          String(step.itemPaddingPx ?? ''),
        ]),
  ].join('.');

const signatureOf = (items: readonly StripItemEstimate[], steps: readonly StripStep[]): string =>
  [
    items
      .map(item => `${String(item.labelLength)}.${String(item.hasIcon)}.${String(item.hasCount)}`)
      .join(','),
    steps.map(stepSignatureOf).join(','),
  ].join('|');

type StripLayoutSource =
  | { readonly ladder: StripLadder; readonly steps?: never }
  | {
      readonly ladder?: never;
      readonly steps: (items: readonly StripItemEstimate[]) => StripSteps;
    };

const NoLabels: readonly string[] = [];

const stripStepsOf = (
  source: StripLayoutSource,
  items: readonly StripItemEstimate[],
): StripSteps => {
  if (source.steps !== undefined) {
    return source.steps(items);
  }
  const [first, ...rest] = stripLadderSteps(source.ladder, {
    hasIconOnEveryItem: items.every(item => item.hasIcon),
  });
  return [{ layout: first }, ...rest.map(layout => ({ layout }))];
};

export type UseStripLayoutParams = StripLayoutSource &
  StripStretchProps & {
    /**
     * Whether a vertical step stretches to the full width of its container.
     *
     * @default false
     */
    readonly isStretchedWhenVertical?: boolean;
    readonly itemPaddingFloorPx?: number;
    readonly items: readonly StripItemProps[];
    readonly labels?: readonly string[];
    readonly metrics: StripMetrics;
    readonly widths: StripItemWidth;
  };

/**
 * Defines the layout {@link useStripLayout} derives for a strip.
 */
export interface StripLayoutResult {
  readonly estimates: readonly StripItemEstimate[];
  readonly isEqual: boolean;
  readonly isIconOnly: boolean;
  readonly labelsByValue: ReadonlyMap<string, string>;
  readonly longestLabelLength: number | undefined;
  readonly state: StripLayoutState;
  readonly step: null | StripStep;
}

type ResolvedStripLayout = Pick<StripLayoutResult, 'state' | 'step'>;

export const useStripLayout = ({
  isStretchedWhenVertical = false,
  itemPaddingFloorPx,
  items,
  labels = NoLabels,
  metrics,
  stretchDistribution,
  stretchFrom,
  widths,
  ...source
}: UseStripLayoutParams): readonly [StripLayoutResult, StripFrameAttacher] => {
  const instance = useId();
  const [wrapper, setWrapper] = useState<HTMLElement | null>(null);
  const [observation, setObservation] = useState<null | StripObservation>(null);
  const estimates = stripItemEstimates(items, { labels });
  const labelsByValue = useMemo(() => stripItemLabels(items, { labels }), [items, labels]);

  const [first, ...rest] = stripStepsOf(source, estimates);
  const signature = signatureOf(estimates, [first, ...rest]);
  const current = observation?.signature === signature ? observation : null;

  const estimated = (step: StripStep): EstimatedStripStep => ({
    estimate: estimateStripStepWidth(step, { items: estimates, metrics }),
    step,
  });

  const fitted = fitStripSteps(
    [estimated(first), ...rest.map(estimated)],
    current?.widths ?? new Map<number, number>(),
  );

  const measure = useEffectEvent((observed: HTMLElement, list: HTMLElement) => {
    const activeStep = fittingStripStep(fitted, observed.clientWidth);
    const activeIndex = fitted.indexOf(activeStep);
    /**
     * Defines whether the active step records the list's measured width.
     *
     * A wrapped step and a vertical step stretched by `isStretchedWhenVertical` both report the
     * container's width as the list's `scrollWidth` rather than their content's, so recording it
     * would skew every row step's calibration and leave the strip stuck in the stack.
     */
    const isSizedByContent =
      activeStep.isWrapped !== true &&
      !(isStretchedWhenVertical && activeStep.layout.orientation === StripOrientation.Vertical);
    const contentWidth = isStripStretchedAt(observed.clientWidth, {
      firstStepWidth: fitted[0].width,
      stretchFrom,
    })
      ? naturalStripWidthOf(observed, list)
      : list.scrollWidth;
    setObservation(previous => {
      const matching = previous?.signature === signature ? previous : null;
      const observedWidths = matching?.widths ?? new Map<number, number>();
      if (
        matching?.activeIndex === activeIndex &&
        (!isSizedByContent || observedWidths.get(activeIndex) === contentWidth)
      ) {
        return matching;
      }
      return {
        activeIndex,
        layout: activeStep.layout,
        signature,
        widths: isSizedByContent
          ? new Map([...observedWidths, [activeIndex, contentWidth]])
          : observedWidths,
      };
    });
  });

  useEffect(() => {
    const list = wrapper?.querySelector<HTMLElement>('[data-strip-list]');
    if (wrapper === null || list === null || list === undefined) {
      return;
    }
    const observer = new ResizeObserver(() => measure(wrapper, list));
    observer.observe(wrapper);
    observer.observe(list);
    return () => observer.disconnect();
  }, [wrapper]);

  const fittingWithLayoutRules = (): StripFitting => ({
    hasLayoutRules: true,
    instance,
    styleSheet: stripLayoutStyleSheet(fitted, {
      instance,
      isStretchedWhenVertical,
      itemPaddingFloorPx,
      itemValues: estimates.flatMap(item => (item.value === undefined ? [] : [item.value])),
      stretchDistribution,
      stretchFrom,
    }),
  });

  const resolvedLayout = (): ResolvedStripLayout => {
    if (rest.length > 0) {
      return {
        state: { fitting: fittingWithLayoutRules(), layout: current?.layout ?? null },
        step: current === null ? null : fitted[current.activeIndex],
      };
    }
    if (isStripOverflowStep(first)) {
      return { state: { fitting: fittingWithLayoutRules(), layout: first.layout }, step: first };
    }
    if (stretchFrom !== undefined) {
      return {
        state: {
          fitting: {
            hasLayoutRules: false,
            instance,
            styleSheet: stripStretchStyleSheet({
              firstStepWidth: fitted[0].width,
              instance,
              itemPaddingFloorPx,
              stretchDistribution,
              stretchFrom,
            }),
          },
          layout: first.layout,
        },
        step: first,
      };
    }
    return { state: { fitting: null, layout: first.layout }, step: first };
  };

  const resolved = resolvedLayout();
  return [
    {
      ...resolved,
      estimates,
      isEqual: widths === StripItemWidth.Equal,
      isIconOnly: isStripIconOnly(resolved.state),
      labelsByValue,
      longestLabelLength:
        widths === StripItemWidth.Optimized
          ? longestStripLabelLength([...labelsByValue.values()])
          : undefined,
    },
    setWrapper,
  ];
};
