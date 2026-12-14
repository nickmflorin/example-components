import { pruneObject } from '@example/lib/primitives';

import type { Color, ColorVariant } from './enums';

/**
 * Defines the appearance a control passes to {@link colorAttributes} to be encoded as data
 * attributes.
 *
 * @template V The variant vocabulary of the control, which may be a set of its own.
 * @template S The variant vocabulary of the hover and selected swaps, which may be narrower.
 */
export interface ColorAttributesArgs<V extends string = `${ColorVariant}`, S extends string = V> {
  readonly color: `${Color}`;
  readonly hoverColor?: `${Color}`;
  readonly hoverVariant?: S;
  readonly isSelected?: boolean;
  readonly selectedColor?: `${Color}`;
  readonly selectedVariant?: S;
  readonly variant: V;
}

/**
 * Defines the data attributes through which a control's root element reports its color, its
 * variant, whether it is selected, and the swaps it takes on hover and while selected.
 *
 * @template V The variant vocabulary of the control, which may be a set of its own.
 * @template S The variant vocabulary of the hover and selected swaps, which may be narrower.
 */
export interface ColorAttributes<V extends string = `${ColorVariant}`, S extends string = V> {
  readonly 'data-color': `${Color}`;
  readonly 'data-hover-color'?: `${Color}`;
  readonly 'data-hover-variant'?: S;
  readonly 'data-selected'?: '';
  readonly 'data-selected-color'?: `${Color}`;
  readonly 'data-selected-variant'?: S;
  readonly 'data-variant': V;
}

/**
 * Builds the data attributes that report a control's color, variant, selected state and swaps, for
 * spreading onto its root element. An optional attribute whose value is not given is left off.
 *
 * @template V The variant vocabulary of the control, which may be a set of its own.
 * @template S The variant vocabulary of the hover and selected swaps, which may be narrower.
 */
export const colorAttributes = <V extends string = `${ColorVariant}`, S extends string = V>({
  color,
  hoverColor,
  hoverVariant,
  isSelected,
  selectedColor,
  selectedVariant,
  variant,
}: ColorAttributesArgs<V, S>): ColorAttributes<V, S> => ({
  'data-color': color,
  'data-variant': variant,
  ...pruneObject({
    'data-hover-color': hoverColor,
    'data-hover-variant': hoverVariant,
    'data-selected': isSelected === true ? ('' as const) : undefined,
    'data-selected-color': selectedColor,
    'data-selected-variant': selectedVariant,
  }),
});
