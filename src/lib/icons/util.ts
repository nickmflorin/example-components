import type { IconSource } from './types';

import { nodeHasRenderableContent } from '../react/react-nodes';

import { IconPosition, isIconComponent } from './types';

/**
 * Returns whether an icon source will put anything on the page.
 *
 * A component is taken on trust, because deciding otherwise would mean rendering it to see, which a
 * predicate cannot do. Everything else is rendered output already, so the question is whether that
 * output has renderable content: `null`, `undefined`, `false` and a blank string all reach an icon
 * slot as legitimate values, and every one of them renders nothing.
 *
 * The distinction is what a caller needs wherever an absent icon changes what else renders. A
 * button given `icon={null}` has no icon for its spinner to take the place of, so it needs the
 * fallback tier rather than the one that swaps an icon where it stands, and `icon !== undefined`
 * cannot tell those two apart.
 */
export const iconRenders = (icon: IconSource): boolean =>
  isIconComponent(icon) || nodeHasRenderableContent(icon);

/**
 * Defines where a control renders its icon, and whether its fallback spinner shows.
 */
export interface IconPlacement {
  readonly isFallbackSpinnerVisible: boolean;
  /**
   * The icon rendered before the label, or `null` where none renders there.
   */
  readonly leading: IconSource | null;
  /**
   * The icon rendered after the label, or `null` where none renders there.
   */
  readonly trailing: IconSource | null;
}

const IconSlots = {
  [IconPosition.Left]: (rendered: IconSource | null) => ({ leading: rendered, trailing: null }),
  [IconPosition.Right]: (rendered: IconSource | null) => ({ leading: null, trailing: rendered }),
} as const satisfies Record<
  `${IconPosition}`,
  (rendered: IconSource | null) => Pick<IconPlacement, 'leading' | 'trailing'>
>;

/**
 * Defines a control's icon and loading state, as {@link placeIcon} reads them.
 */
export interface PlaceIconOptions {
  readonly icon?: IconSource;
  readonly iconPosition: `${IconPosition}`;
  readonly isLoading: boolean;
}

/**
 * Resolves which side of its label a control's icon renders on and whether the fallback spinner
 * shows, and renders neither. An icon that renders nothing, such as `null`, `false` or a blank
 * string, counts as absent, so a loading control then shows the fallback spinner.
 */
export const placeIcon = ({ icon, iconPosition, isLoading }: PlaceIconOptions): IconPlacement => {
  const rendered = icon !== undefined && iconRenders(icon) ? icon : null;
  return {
    isFallbackSpinnerVisible: isLoading && rendered === null,
    ...IconSlots[iconPosition](rendered),
  };
};
