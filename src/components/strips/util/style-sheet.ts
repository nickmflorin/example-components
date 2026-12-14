import type { StripStretchProps } from './layout';
import type { StripOverflowStep, StripStep } from './steps';

import {
  StripContent,
  StripOrientation,
  StripStretchDistribution,
  StripStretchPoint,
} from './layout';
import { isStripOverflowStep } from './steps';

const LabelDeclarations = {
  [StripContent.Icons]:
    'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border-width:0;' +
    'overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap',
  [StripContent.Labels]:
    'position:revert-layer;width:revert-layer;height:revert-layer;margin:revert-layer;' +
    'padding:revert-layer;border-width:revert-layer;overflow:revert-layer;clip:revert-layer;' +
    'white-space:revert-layer',
} as const satisfies Record<StripContent, string>;

const ListDeclarations = {
  [StripOrientation.Horizontal]: 'flex-direction:revert-layer;align-items:revert-layer',
  [StripOrientation.Vertical]: 'flex-direction:column;align-items:stretch',
} as const satisfies Record<StripOrientation, string>;

const StretchDeclarations = {
  [StripOrientation.Horizontal]: 'width:revert-layer',
  [StripOrientation.Vertical]: 'width:100%',
} as const satisfies Record<StripOrientation, string>;

export type FittedStripStep = StripStep & { readonly width: number };

export type FittedStripSteps = readonly [FittedStripStep, ...FittedStripStep[]];

interface StripStepRulesOptions {
  readonly isStretchedWhenVertical: boolean;
  readonly itemValues: readonly string[];
}

const quotedAttributeValue = (value: string): string =>
  `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;

const stripListDeclarations = (
  step: StripStep,
  { isStretchedWhenVertical }: StripStepRulesOptions,
): string =>
  [
    ListDeclarations[step.layout.orientation],
    ...(step.isWrapped === undefined
      ? []
      : [step.isWrapped ? 'flex-wrap:wrap' : 'flex-wrap:revert-layer']),
    ...(isStretchedWhenVertical ? [StretchDeclarations[step.layout.orientation]] : []),
  ].join(';');

const visibilityOf = (isVisible: boolean): string => (isVisible ? 'visible' : 'hidden');

const CollapsedShellDeclarations =
  'padding:0;border-width:0;background-color:transparent;backdrop-filter:none';

const stripOverflowRules = (
  scope: string,
  step: StripOverflowStep,
  itemValues: readonly string[],
): string => {
  const hidden = new Set(step.hidden);
  const firstShown = itemValues.find(value => !hidden.has(value));
  const shown = itemValues.flatMap((value, index) => (hidden.has(value) ? [] : [{ index, value }]));
  const neighbourRules = shown.flatMap((item, position) => {
    const next = shown.at(position + 1);
    const isNextAdjacent =
      next === undefined ? item.index === itemValues.length - 1 : next.index === item.index + 1;
    if (isNextAdjacent || (next === undefined && step.overflow === null)) {
      return [];
    }
    const target =
      next === undefined
        ? '[data-strip-overflow]'
        : `[data-strip-item=${quotedAttributeValue(next.value)}]`;
    return [
      `${scope} [data-strip-item=${quotedAttributeValue(item.value)}]` +
        `:is([data-state=active],:hover)~${target}::before{display:none}`,
    ];
  });
  const isActiveInside = step.overflow?.isActiveInside ?? false;
  const isCollapsed = step.isCollapsed ?? false;
  const overflowDisplay = step.overflow === null || isCollapsed ? 'none' : 'revert-layer';
  return [
    `${scope} [data-strip-item]{display:revert-layer}`,
    ...step.hidden.map(
      value => `${scope} [data-strip-item=${quotedAttributeValue(value)}]{display:none}`,
    ),
    `${scope} [data-strip-overflow]{display:${overflowDisplay}}`,
    `${scope} [data-strip-overflow-label="more"]{visibility:${visibilityOf(!isActiveInside)}}`,
    `${scope} [data-strip-overflow-label="active"]{visibility:${visibilityOf(isActiveInside)}}`,
    `${scope} [data-strip-overflow-surface]{display:${isActiveInside ? 'block' : 'none'}}`,
    `${scope} [data-strip-collapsed]{display:${isCollapsed ? 'revert-layer' : 'none'}}`,
    ...(isCollapsed ? [`${scope} [data-strip-list]{${CollapsedShellDeclarations}}`] : []),
    ...neighbourRules,
    ...(firstShown === undefined
      ? []
      : [`${scope} [data-strip-item=${quotedAttributeValue(firstShown)}]::before{display:none}`]),
    ...(step.itemPaddingPx === undefined
      ? []
      : [
          `${scope} [data-strip-item],${scope} ` +
            `[data-strip-overflow]{padding-inline:${String(step.itemPaddingPx)}px}`,
        ]),
  ].join('');
};

const stripScopeOf = (instance: string): string => `[data-strip-instance="${instance}"]`;

const stripLayoutRules = (
  instance: string,
  step: StripStep,
  options: StripStepRulesOptions,
): string => {
  const scope = stripScopeOf(instance);
  const isRow = step.layout.orientation === StripOrientation.Horizontal && step.isWrapped !== true;
  return (
    `${scope} [data-strip-list]{${stripListDeclarations(step, options)}}${scope} ` +
    `[data-strip-label]{${LabelDeclarations[step.layout.content]}}${scope} ` +
    `[data-strip-list]>*::before{display:${isRow ? 'revert-layer' : 'none'}}` +
    (isStripOverflowStep(step) ? stripOverflowRules(scope, step, options.itemValues) : '')
  );
};

/**
 * Defines the attribute that suspends the stretch block while the hook reads the strip's natural
 * width.
 */
export const StripMeasuringAttribute = 'data-strip-measuring';

/**
 * Defines where a strip stretches, with the first step's fitted width that the compression point
 * depends on.
 */
interface StripStretchPlacement {
  readonly firstStepWidth: number;
  readonly stretchFrom?: StripStretchProps['stretchFrom'];
}

interface StripStretchStyleSheetOptions extends StripStretchPlacement {
  readonly instance: string;
  /**
   * The per-item padding floor while stretched, where each item gives up its own slack down to its
   * content plus the floor, so stretch slack never counts toward fit.
   */
  readonly itemPaddingFloorPx?: number;
  readonly stretchDistribution?: StripStretchProps['stretchDistribution'];
}

const StretchItemDeclarations = {
  [StripStretchDistribution.Equal]: 'flex:1 1 0;min-width:max-content',
  [StripStretchDistribution.Natural]: 'flex-grow:1',
} as const satisfies Record<StripStretchDistribution, string>;

/**
 * Builds the container query a stretch applies under, or null where there is none.
 *
 * Both forms of `stretchFrom` become a query in this one place, so the sheet and the probe agree.
 */
const stripStretchQueryOf = ({
  firstStepWidth,
  stretchFrom,
}: StripStretchPlacement): null | string => {
  if (stretchFrom === undefined) {
    return null;
  }
  return stretchFrom === StripStretchPoint.Compression
    ? `(width < ${String(firstStepWidth)}px)`
    : `(width >= ${String(stretchFrom)}px)`;
};

/**
 * Reports whether the CSS has stretched the row at an available width.
 *
 * The test is the same as the stretch query's, in JavaScript, so the hook measures through the
 * probe exactly when the CSS has stretched the row.
 */
export const isStripStretchedAt = (
  available: number,
  { firstStepWidth, stretchFrom }: StripStretchPlacement,
): boolean => {
  if (stretchFrom === undefined) {
    return false;
  }
  return stretchFrom === StripStretchPoint.Compression
    ? available < firstStepWidth
    : available >= stretchFrom;
};

/**
 * Builds the style sheet that makes a strip fill its container at `stretchFrom`, or nothing where
 * it is unset.
 */
export const stripStretchStyleSheet = ({
  instance,
  itemPaddingFloorPx,
  stretchDistribution = StripStretchDistribution.Natural,
  ...placement
}: StripStretchStyleSheetOptions): string => {
  const query = stripStretchQueryOf(placement);
  if (query === null) {
    return '';
  }
  const scope = `${stripScopeOf(instance)}:not([${StripMeasuringAttribute}])`;
  return (
    `@container ${query}{${scope} [data-strip-list]{width:100%}${scope} ` +
    `[data-strip-list]>*{${StretchItemDeclarations[stretchDistribution]}}${scope} ` +
    `[data-strip-list]>:not([data-strip-collapsed]){justify-content:center}` +
    (itemPaddingFloorPx === undefined
      ? ''
      : `${scope} [data-strip-item],${scope} ` +
        `[data-strip-overflow]{padding-inline:${String(itemPaddingFloorPx)}px}`) +
    '}'
  );
};

interface StripLayoutStyleSheetOptions extends Omit<
  StripStretchStyleSheetOptions,
  'firstStepWidth'
> {
  readonly isStretchedWhenVertical?: boolean;
  readonly itemValues?: readonly string[];
}

const NoItemValues: readonly string[] = [];

interface StyleSheetAccumulator {
  readonly css: string;
  readonly previous: FittedStripStep;
}

/**
 * Builds the style sheet that applies each step's layout to one strip instance by container query.
 *
 * The queries live in a per-instance `<style>` because a container query's width cannot come from a
 * CSS variable and a query cannot go in an inline style attribute.
 */
export const stripLayoutStyleSheet = (
  [first, ...rest]: FittedStripSteps,
  {
    instance,
    isStretchedWhenVertical = false,
    itemPaddingFloorPx,
    itemValues = NoItemValues,
    stretchDistribution,
    stretchFrom,
  }: StripLayoutStyleSheetOptions,
): string =>
  rest.reduce<StyleSheetAccumulator>(
    ({ css, previous }, step, index) =>
      step.width >= previous.width && index < rest.length - 1
        ? { css, previous }
        : {
            css:
              `${css}@container (width < ${String(previous.width)}px){` +
              `${stripLayoutRules(instance, step, { isStretchedWhenVertical, itemValues })}}`,
            previous: step,
          },
    {
      css: stripLayoutRules(instance, first, { isStretchedWhenVertical, itemValues }),
      previous: first,
    },
  ).css +
  stripStretchStyleSheet({
    firstStepWidth: first.width,
    instance,
    itemPaddingFloorPx,
    stretchDistribution,
    stretchFrom,
  });

/**
 * Picks the step that fits an available width, by the same test the style sheet applies, so the
 * step the browser measures is the step on screen.
 */
export const fittingStripStep = (steps: FittedStripSteps, available: number): FittedStripStep =>
  steps.find(step => step.width <= available) ?? steps[steps.length - 1];
