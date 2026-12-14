import { describe, expect, it } from 'vitest';

import { ControlSize } from '@/appearance/enums';
import { nearestControlSize } from '@/appearance/sizes';

describe('nearestControlSize', () => {
  it.each<[string, number, ControlSize]>([
    ['an exact match', 32, ControlSize.Sm],
    ['a value nearer the larger of two steps', 35, ControlSize.Md],
    ['a value nearer the smaller of two steps', 37, ControlSize.Md],
    ['a tie, as the smaller step', 26, ControlSize.Xxs],
    ['a tie between xs-plus and sm, as xs-plus', 31, ControlSize.XsPlus],
    ['a value below the smallest step', 12, ControlSize.Xxs],
    ['a value above the largest step', 64, ControlSize.Xl],
    ['a tie between xs and xs-plus, as xs', 29, ControlSize.Xs],
    ['a tie between sm and md, as sm', 34, ControlSize.Sm],
    ['a tie between md and lg, as md', 38, ControlSize.Md],
    ['a tie between lg and xl, as lg', 42, ControlSize.Lg],
  ])('maps %s to its nearest step', (_label, pixels, step) => {
    expect(nearestControlSize(pixels)).toBe(step);
  });
});
