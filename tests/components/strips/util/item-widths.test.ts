import { describe, expect, it } from 'vitest';

import {
  longestStripLabelLength,
  optimizedStripItemPadding,
  StripItemWidth,
} from '../../../../src/components/strips/util/item-widths';

describe('StripItemWidth', () => {
  it('is a frozen set of the three width modes', () => {
    expect(Object.isFrozen(StripItemWidth)).toBe(true);
    expect(Object.values(StripItemWidth).toSorted()).toStrictEqual([
      'equal',
      'natural',
      'optimized',
    ]);
  });
});

describe('longestStripLabelLength', () => {
  it.each<[string, readonly string[], number]>([
    ['the longest of several labels', ['Saved', 'Artifacts', 'Reading'], 9],
    ['a single label', ['Saved'], 5],
    ['no labels', [], 0],
  ])('returns %s', (_case, labels, expected) => {
    expect(longestStripLabelLength(labels)).toBe(expected);
  });
});

describe('optimizedStripItemPadding', () => {
  it('pads both sides by an eighth of a character per character short of the longest', () => {
    expect(
      optimizedStripItemPadding({
        labelLength: 4,
        leadingPx: 16,
        longestLabelLength: 8,
        trailingPx: 12,
      }),
    ).toStrictEqual({
      paddingLeft: 'calc(16px + 0.5ch)',
      paddingRight: 'calc(12px + 0.5ch)',
    });
  });

  it.each<[string, number]>([
    ['the longest label', 8],
    ['a label longer than the stated longest', 10],
  ])('adds nothing to %s', (_case, labelLength) => {
    expect(
      optimizedStripItemPadding({
        labelLength,
        leadingPx: 10,
        longestLabelLength: 8,
        trailingPx: 10,
      }),
    ).toStrictEqual({ paddingLeft: 'calc(10px + 0ch)', paddingRight: 'calc(10px + 0ch)' });
  });
});
