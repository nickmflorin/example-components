import { describe, expect, it } from 'vitest';

import type { PageWindowEntry } from '../page-window';

import { pageWindow } from '../page-window';

const pageEntry = (page: number): PageWindowEntry => ({ kind: 'page', page });

const gapBefore = (before: number): PageWindowEntry => ({ before, kind: 'gap' });

describe('pageWindow', () => {
  it.each<[string, number, number, number | undefined, readonly PageWindowEntry[]]>([
    ['a set of one page', 1, 1, undefined, [pageEntry(1)]],
    ['the first of two pages', 1, 2, undefined, [pageEntry(1), pageEntry(2)]],
    ['the middle of three pages', 2, 3, undefined, [pageEntry(1), pageEntry(2), pageEntry(3)]],
    [
      'the middle of five pages, whose neighbors meet both ends',
      3,
      5,
      undefined,
      [pageEntry(1), pageEntry(2), pageEntry(3), pageEntry(4), pageEntry(5)],
    ],
    [
      'the first page of a long set',
      1,
      10,
      undefined,
      [pageEntry(1), pageEntry(2), gapBefore(10), pageEntry(10)],
    ],
    [
      'the last page of a long set',
      10,
      10,
      undefined,
      [pageEntry(1), gapBefore(9), pageEntry(9), pageEntry(10)],
    ],
    [
      'a page near the start of a long set',
      3,
      10,
      undefined,
      [pageEntry(1), pageEntry(2), pageEntry(3), pageEntry(4), gapBefore(10), pageEntry(10)],
    ],
    [
      'a page near the end of a long set',
      8,
      10,
      undefined,
      [pageEntry(1), gapBefore(7), pageEntry(7), pageEntry(8), pageEntry(9), pageEntry(10)],
    ],
    [
      'an interior page of a long set',
      5,
      10,
      undefined,
      [
        pageEntry(1),
        gapBefore(4),
        pageEntry(4),
        pageEntry(5),
        pageEntry(6),
        gapBefore(10),
        pageEntry(10),
      ],
    ],
    [
      'an interior page with two neighbors on each side',
      5,
      10,
      2,
      [
        pageEntry(1),
        gapBefore(3),
        pageEntry(3),
        pageEntry(4),
        pageEntry(5),
        pageEntry(6),
        pageEntry(7),
        gapBefore(10),
        pageEntry(10),
      ],
    ],
  ])('draws %s', (_label, page, pageCount, siblings, expected) => {
    expect(pageWindow(page, pageCount, siblings)).toStrictEqual(expected);
  });
});
