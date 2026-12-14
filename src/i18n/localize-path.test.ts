import { getLocaleFromPath } from 'intlayer';
import { describe, expect, it, vi } from 'vitest';

import { localizePathname } from './localize-path';

describe('localizePathname', () => {
  it('returns the pathname unchanged for the default locale', () => {
    expect(localizePathname(new URL('http://localhost:5174/home'), '/items')).toBe('/items');
  });

  it('prefixes the pathname with the locale from the url', () => {
    vi.mocked(getLocaleFromPath).mockReturnValueOnce('es');
    expect(localizePathname(new URL('http://localhost:5174/es/home'), '/items')).toBe(
      '/es/items',
    );
  });

  /* The loader's `url` is normalized, so no `.data` suffix reaches getLocaleFromPath; passing
     request.url would resolve "es.data" to the default locale. */
  it('reads the locale off a normalized url, not a raw .data request url', () => {
    const url = new URL('http://localhost:5174/es');
    localizePathname(url, '/items');
    expect(vi.mocked(getLocaleFromPath)).toHaveBeenCalledWith('http://localhost:5174/es');
  });
});
