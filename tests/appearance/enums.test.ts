import { describe, expect, expectTypeOf, it } from 'vitest';

import type { StatusIsColor } from '@/appearance/enums';
import { Color, Shape, Status } from '@/appearance/enums';

enum FixtureStatus {
  Error = 'error',
  Missing = 'missing',
}

describe('appearance enums', () => {
  it('gives every status the color of the same value', () => {
    const colors: string[] = Object.values(Color);
    expect(colors).toStrictEqual(expect.arrayContaining(Object.values(Status)));
  });

  it('accepts an enum member where its template literal type is expected', () => {
    expectTypeOf(Shape.Square).toExtend<`${Shape}`>();
  });

  it('proves the real statuses are all colors', () => {
    expectTypeOf<StatusIsColor>().toEqualTypeOf<true>();
  });

  it('rejects a status that has no color', () => {
    expectTypeOf<`${FixtureStatus}` extends `${Color}` ? true : false>().toEqualTypeOf<false>();
  });
});
