import { describe, expect, it } from 'vitest';

import { createPathRegex } from '../patterns';

describe('createPathRegex', () => {
  it.each<[string, string, string, boolean]>([
    ['the path itself', '/items', '/items', true],
    ['a path directly beneath it', '/items', '/items/jane-doe', true],
    ['a path several segments beneath it', '/items', '/items/jane-doe/notes', true],
    ['the path with a trailing slash', '/items', '/items/', true],
    ['the path carrying a query string', '/items', '/items?tab=all', true],
    ['a path beneath it carrying a query string', '/items', '/items/jane-doe?tab=all', true],
    ['a path that merely shares its prefix', '/items', '/itemization', false],
    ['a prefix-sharing path carrying a query string', '/items', '/itemization?tab=all', false],
    ['an unrelated path', '/items', '/library', false],
    ['a placeholder filled by one segment', '/items/:key', '/items/jane-doe', true],
    ['a placeholder given no segment at all', '/items/:key', '/items', false],
    ['a placeholder followed by more segments', '/items/:key', '/items/jane-doe/notes', true],
    ['a path anchored at the start', '/items', '/app/items', false],
    ['a regular expression character read literally', '/files/a.pdf', '/files/a-pdf', false],
    ['the escaped character itself', '/files/a.pdf', '/files/a.pdf', true],
  ])('admits %s while matching to a segment boundary', (_label, pattern, pathname, expected) => {
    expect.assertions(1);
    expect(createPathRegex(pattern).test(pathname)).toBe(expected);
  });

  it.each<[string, string, string, boolean]>([
    ['the path itself', '/items', '/items', true],
    ['the path with a trailing slash', '/items', '/items/', true],
    ['the path carrying a query string', '/items', '/items?tab=all', true],
    ['a path directly beneath it', '/items', '/items/jane-doe', false],
    ['a placeholder filled by exactly one segment', '/items/:key', '/items/jane-doe', true],
    ['a placeholder followed by more segments', '/items/:key', '/items/jane-doe/notes', false],
    ['a placeholder given no segment at all', '/items/:key', '/items', false],
    ['a path that merely shares its prefix', '/items', '/itemization', false],
  ])('admits %s while matching exactly', (_label, pattern, pathname, expected) => {
    expect.assertions(1);
    expect(createPathRegex(pattern, { isExact: true }).test(pathname)).toBe(expected);
  });

  it.each<[string, string]>([
    ['a hyphenated slug', '/items/jane-doe'],
    ['a universally unique identifier', '/items/407e42c3-4b3d-4f53-9263-4d5d3a4cd35a'],
    ['a numeric identifier', '/items/1284'],
    ['an underscored identifier', '/items/jane_doe'],
    ['a camel-cased name', '/items/janeDoe'],
    ['a name carrying a dot', '/items/jane.doe'],
    ['a percent-encoded name', '/items/jane%20doe'],
    ['a name carrying non-latin characters', '/items/安娜'],
  ])('fills a placeholder with %s', (_label, pathname) => {
    expect.assertions(1);
    expect(createPathRegex('/items/:key', { isExact: true }).test(pathname)).toBe(true);
  });

  it.each<[string, string, boolean]>([
    ['the excluded value itself', '/items/all', false],
    ['a value merely opening with it', '/items/allison', true],
    ['an unrelated value', '/items/jane-doe', true],
  ])(
    'refuses an excluded value on the placeholder it names, admitting %s',
    (_label, pathname, expected) => {
      expect.assertions(1);
      expect(
        createPathRegex('/items/:key', { excludeParams: { key: 'all' }, isExact: true }).test(
          pathname,
        ),
      ).toBe(expected);
    },
  );

  it.each<[string, string, boolean]>([
    ['the first excluded value', '/items/all', false],
    ['the second excluded value', '/items/mine', false],
    ['a value neither excludes', '/items/jane-doe', true],
  ])('refuses every value a placeholder excludes, admitting %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(
      createPathRegex('/items/:key', {
        excludeParams: { key: ['all', 'mine'] },
        isExact: true,
      }).test(pathname),
    ).toBe(expected);
  });

  it.each<[string, string, boolean]>([
    ['the placeholder it names', '/programs/1/levels/all', false],
    ['a placeholder it does not name', '/programs/all/levels/2', true],
    ['neither placeholder', '/programs/1/levels/2', true],
  ])('confines an exclusion to %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(
      createPathRegex('/programs/:programId/levels/:levelId', {
        excludeParams: { levelId: 'all' },
        isExact: true,
      }).test(pathname),
    ).toBe(expected);
  });

  it('reads a regular expression character in an excluded value literally', () => {
    const regex = createPathRegex('/items/:key', {
      excludeParams: { key: 'a.c' },
      isExact: true,
    });
    expect(regex.test('/items/abc')).toBe(true);
  });
});
