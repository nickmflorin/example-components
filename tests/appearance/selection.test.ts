import { describe, expect, it } from 'vitest';

import type { SelectionSource } from '@/appearance/selection';
import { isSelectedFrom } from '@/appearance/selection';

describe('isSelectedFrom', () => {
  it.each<[string, SelectionSource, boolean]>([
    ['isSelected true', { isSelected: true }, true],
    ['aria-pressed true', { 'aria-pressed': true }, true],
    ['aria-pressed "true"', { 'aria-pressed': 'true' }, true],
    ['aria-selected true', { 'aria-selected': true }, true],
    ['aria-selected "true"', { 'aria-selected': 'true' }, true],
    ['aria-expanded true', { 'aria-expanded': true }, true],
    ['aria-expanded "true"', { 'aria-expanded': 'true' }, true],
    ['one source true beside another false', { 'aria-pressed': false, isSelected: true }, true],
    ['nothing given', {}, false],
    ['isSelected false', { isSelected: false }, false],
    ['aria-pressed false', { 'aria-pressed': false }, false],
    ['aria-pressed "false"', { 'aria-pressed': 'false' }, false],
    ['aria-pressed "mixed"', { 'aria-pressed': 'mixed' }, false],
    ['aria-selected "false"', { 'aria-selected': 'false' }, false],
    ['aria-expanded "false"', { 'aria-expanded': 'false' }, false],
  ])('reads %s as selected: %s', (_label, source, expected) => {
    expect(isSelectedFrom(source)).toBe(expected);
  });
});
