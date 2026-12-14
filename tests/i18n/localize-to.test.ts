import { describe, expect, it } from 'vitest';

import { localizeTo } from '@/i18n/localize-to';

describe('localizeTo', () => {
  it.each<[string, string, 'en' | 'es', string]>([
    [
      'leaves an external https URL untouched',
      'https://example.com/x',
      'es',
      'https://example.com/x',
    ],
    [
      'leaves a protocol-relative URL untouched',
      '//cdn.example.com/x',
      'es',
      '//cdn.example.com/x',
    ],
    ['prefixes an internal path with a non-default locale', '/items', 'es', '/es/items'],
    ['leaves an internal path bare for the default locale', '/items', 'en', '/items'],
  ])('%s', (_label, to, locale, expected) => {
    expect(localizeTo(to, locale)).toBe(expected);
  });

  it('leaves external To objects untouched', () => {
    const to = { pathname: 'https://example.com/x' };
    expect(localizeTo(to, 'es')).toBe(to);
  });

  it('localizes the pathname of internal To objects', () => {
    expect(localizeTo({ pathname: '/items', search: '?a=1' }, 'es')).toStrictEqual({
      pathname: '/es/items',
      search: '?a=1',
    });
  });

  it('defaults a missing pathname to root', () => {
    expect(localizeTo({ search: '?a=1' }, 'es')).toStrictEqual({
      pathname: '/es',
      search: '?a=1',
    });
  });
});
