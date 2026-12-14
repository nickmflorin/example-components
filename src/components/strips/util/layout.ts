export const StripOrientation = Object.freeze({
  Horizontal: 'horizontal',
  Vertical: 'vertical',
} as const);

export type StripOrientation = (typeof StripOrientation)[keyof typeof StripOrientation];

export const StripContent = Object.freeze({
  Icons: 'icons',
  Labels: 'labels',
} as const);

export type StripContent = (typeof StripContent)[keyof typeof StripContent];

/**
 * Defines what a strip does when no step fits.
 */
export enum StripFallback {
  /**
   * The collapse of the whole strip into one dropdown that shows the active tab.
   */
  Menu = 'menu',
  Stack = 'stack',
  Wrap = 'wrap',
}

export interface StripLayout {
  readonly content: StripContent;
  readonly orientation: StripOrientation;
}

export type StripLadderSteps = readonly [StripLayout, ...StripLayout[]];

/**
 * Defines the layout a strip falls back through as its container narrows: one layout, held as
 * given, or an ordered ladder of steps.
 */
export type StripLadder = StripLadderSteps | StripLayout;

/**
 * Defines the layout props a strip takes: one layout, with wrapping opt-in, or a ladder.
 */
export type StripLayoutProps =
  | { readonly isWrapEnabled?: boolean; readonly layout?: StripLayout }
  | { readonly isWrapEnabled?: never; readonly layout: StripLadderSteps };

/**
 * Defines the named points at which a strip goes full width.
 */
export enum StripStretchPoint {
  Compression = 'compression',
}

/**
 * Defines how a stretched row shares its width.
 */
export enum StripStretchDistribution {
  Equal = 'equal',
  Natural = 'natural',
}

export interface StripStretchProps {
  /**
   * The way a stretched row shares its width.
   *
   * @default 'natural'
   */
  readonly stretchDistribution?: `${StripStretchDistribution}`;
  /**
   * The point from which the strip fills its container and its items share the extra space, where
   * unset means off. A {@link StripStretchPoint} names the point, and a number is the container
   * width in pixels at and above which the strip stretches.
   */
  readonly stretchFrom?: `${StripStretchPoint}` | number;
}

export const LabelledRowStripLayout = Object.freeze({
  content: StripContent.Labels,
  orientation: StripOrientation.Horizontal,
} as const satisfies StripLayout);

/**
 * Defines the ladder a strip falls back through when it asks for the automatic one.
 */
export const AutoStripLadder = Object.freeze([
  LabelledRowStripLayout,
  { content: StripContent.Icons, orientation: StripOrientation.Horizontal },
  { content: StripContent.Labels, orientation: StripOrientation.Vertical },
] as const satisfies StripLadderSteps);

const isSameStripLayout = (layout: StripLayout, other: StripLayout | undefined): boolean =>
  other?.content === layout.content && other.orientation === layout.orientation;

interface StripLadderStepsOptions {
  readonly hasIconOnEveryItem: boolean;
}

/**
 * Resolves the steps a ladder falls through, dropping the icon step when any item lacks an icon.
 */
export const stripLadderSteps = (
  ladder: StripLadder,
  { hasIconOnEveryItem }: StripLadderStepsOptions,
): StripLadderSteps => {
  const [first, ...rest]: StripLadderSteps = 'content' in ladder ? [ladder] : ladder;

  const drawable = (step: StripLayout): StripLayout =>
    hasIconOnEveryItem ? step : { ...step, content: StripContent.Labels };
  return rest.reduce<StripLadderSteps>(
    (kept, step) =>
      isSameStripLayout(drawable(step), kept.at(-1)) ? kept : [...kept, drawable(step)],
    [drawable(first)],
  );
};
