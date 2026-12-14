import { describe, expect, it } from 'vitest';

import { Shape } from '@/appearance/enums';
import { DefaultShape, ShapeClasses } from '@/appearance/shapes';

describe('shapes', () => {
  it.each<[string, Shape, string]>([
    ['rounded', Shape.Rounded, 'rounded-full'],
    ['square', Shape.Square, 'rounded-md'],
  ])('maps the %s shape to its corner class', (_label, shape, classes) => {
    expect(ShapeClasses[shape]).toBe(classes);
  });

  it('covers every shape and no other', () => {
    expect(Object.keys(ShapeClasses).sort()).toStrictEqual(Object.values(Shape).sort());
  });

  it('defaults to the square shape', () => {
    expect(DefaultShape).toBe(Shape.Square);
  });
});
