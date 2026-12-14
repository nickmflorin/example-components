import { describe, expect, expectTypeOf, it } from 'vitest';

import { normalizePathPrefix } from '../patterns';

describe('normalizePathPrefix', () => {
  it.each<[string, string, string]>([
    ['a bare segment', 'en', '/en'],
    ['one leading slash', '/en', '/en'],
    ['several leading slashes', '///en', '/en'],
    ['trailing slashes', 'en///', '/en'],
    ['slashes on both ends', '//en/', '/en'],
    ['a nested prefix', '/org/1/', '/org/1'],
    ['only slashes', '///', ''],
    ['an empty string', '', ''],
  ])('normalizes %s', (_label, prefix, expected) => {
    expect(normalizePathPrefix(prefix)).toBe(expected);
  });

  it('types a literal prefix as its normalized literal', () => {
    expect(normalizePathPrefix('//en/')).toBe('/en');
    expectTypeOf(normalizePathPrefix('//en/')).toEqualTypeOf<'/en'>();
    expectTypeOf(normalizePathPrefix('/')).toEqualTypeOf<''>();
  });
});
