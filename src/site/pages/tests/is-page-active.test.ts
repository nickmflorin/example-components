import { describe, expect, it } from 'vitest';

import type { PageConfiguration } from '../types';

import { createPathRegex } from '../patterns';
import { isPageActive } from '../util';

const RailedPage: PageConfiguration = {
  id: 'items',
  matcher: createPathRegex('/items', { isExact: true }),
  navigation: {
    activeMatcher: [createPathRegex('/items'), createPathRegex('/rooms')],
    enabled: true,
    location: 'primary',
    order: 1,
  },
  path: '/items',
};

const SingleMatcherPage: PageConfiguration = {
  id: 'library',
  matcher: createPathRegex('/library', { isExact: true }),
  navigation: {
    activeMatcher: createPathRegex('/library'),
    enabled: true,
    location: 'primary',
    order: 2,
  },
  path: '/library',
};

const UndeclaredActivePage: PageConfiguration = {
  id: 'memory',
  matcher: createPathRegex('/memory', { isExact: true }),
  navigation: { activeMatcher: null, enabled: true, location: 'primary', order: 3 },
  path: '/memory',
};

const RaillessPage: PageConfiguration = {
  id: 'item-detail',
  matcher: createPathRegex('/items/:key', { isExact: true }),
  navigation: null,
  path: '/items/:key',
};

describe('isPageActive', () => {
  it.each<[string, string, boolean]>([
    ['the first of them', '/items/jane-doe', true],
    ['the second of them', '/rooms/jane-doe-1', true],
    ['neither of them', '/library', false],
  ])('reads several declared matchers, and admits %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(isPageActive(RailedPage, pathname)).toBe(expected);
  });

  it.each<[string, string, boolean]>([
    ['the path itself', '/library', true],
    ['a path beneath it', '/library/reading', true],
    ['an unrelated path', '/items', false],
  ])('reads one declared matcher, and admits %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(isPageActive(SingleMatcherPage, pathname)).toBe(expected);
  });

  it.each<[string, string, boolean]>([
    ['the page itself', '/memory', true],
    ['a path beneath the page', '/memory/facts', false],
  ])(
    'falls back to the page matcher when the entry declares none, on %s',
    (_label, pathname, expected) => {
      expect.assertions(1);
      expect(isPageActive(UndeclaredActivePage, pathname)).toBe(expected);
    },
  );

  it.each<[string, string, boolean]>([
    ['the page itself', '/items/jane-doe', true],
    ['a path beneath the page', '/items/jane-doe/notes', false],
  ])('answers for a page on no rail at all, on %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(isPageActive(RaillessPage, pathname)).toBe(expected);
  });

  it.each<[string, string, boolean]>([
    ['a pathname it admits', '/items/jane-doe', true],
    ['a pathname it refuses', '/library', false],
  ])('answers for a single matcher handed over directly, on %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(isPageActive(createPathRegex('/items'), pathname)).toBe(expected);
  });

  it.each<[string, string, boolean]>([
    ['a pathname the first admits', '/items', true],
    ['a pathname the second admits', '/rooms/jane-doe-1', true],
    ['a pathname neither admits', '/library', false],
  ])('answers for several matchers handed over directly, on %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(isPageActive([createPathRegex('/items'), createPathRegex('/rooms')], pathname)).toBe(
      expected,
    );
  });
});
