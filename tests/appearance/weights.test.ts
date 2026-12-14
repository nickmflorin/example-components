import { describe, expect, it } from 'vitest';

import { FontWeight } from '@/appearance/enums';
import { WeightClasses } from '@/appearance/weights';

describe('weights', () => {
  it.each<[string, FontWeight, string]>([
    ['bold', FontWeight.Bold, 'font-bold'],
    ['medium', FontWeight.Medium, 'font-medium'],
    ['regular', FontWeight.Regular, 'font-normal'],
    ['semibold', FontWeight.Semibold, 'font-semibold'],
  ])('maps the %s weight to its font class', (_label, weight, classes) => {
    expect(WeightClasses[weight]).toBe(classes);
  });

  it('covers every font weight and no other', () => {
    expect(Object.keys(WeightClasses).sort()).toStrictEqual(Object.values(FontWeight).sort());
  });
});
