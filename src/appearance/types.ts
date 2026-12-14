import type { Color, ColorVariant, ControlSize, FontWeight, Shape } from './enums';

/**
 * Defines the variants that draw a box, which a hover or a selection may swap between.
 */
export type BoxedColorVariant = Exclude<
  `${ColorVariant}`,
  `${ColorVariant.Bare | ColorVariant.Inline}`
>;

export interface ColorProps {
  readonly color?: `${Color}`;
  readonly hoverColor?: `${Color}`;
  readonly selectedColor?: `${Color}`;
}

export interface SelectionProps {
  readonly isSelected?: boolean;
}

export interface ShapeProps {
  readonly shape?: `${Shape}`;
}

export interface SizeProps {
  readonly size?: `${ControlSize}`;
}

/**
 * Defines the variant axis with the props each variant admits, keyed by `variant`, so a boxless
 * variant refuses a variant swap and `inline` refuses the box's size, shape and weight.
 */
export type VariantAxisProps<S extends string> =
  | {
      readonly fontWeight?: `${FontWeight}`;
      readonly hoverVariant?: BoxedColorVariant;
      readonly selectedVariant?: BoxedColorVariant;
      readonly shape?: `${Shape}`;
      readonly size?: S;
      readonly variant?: BoxedColorVariant;
    }
  | {
      readonly fontWeight?: `${FontWeight}`;
      readonly hoverVariant?: never;
      readonly selectedVariant?: never;
      readonly shape?: `${Shape}`;
      readonly size?: S;
      readonly variant: `${ColorVariant.Bare}`;
    }
  | {
      readonly fontWeight?: never;
      readonly hoverVariant?: never;
      readonly selectedVariant?: never;
      readonly shape?: never;
      readonly size?: never;
      readonly variant: `${ColorVariant.Inline}`;
    };

export interface WeightProps {
  readonly fontWeight?: `${FontWeight}`;
}
