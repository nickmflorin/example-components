import { Shape } from './enums';

export const ShapeClasses = {
  [Shape.Rounded]: 'rounded-full',
  [Shape.Square]: 'rounded-md',
} as const satisfies Record<`${Shape}`, string>;

export const DefaultShape = Shape.Square;
