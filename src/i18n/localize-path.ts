import { getLocaleFromPath, getLocalizedUrl } from 'intlayer';

import type { LocalesValues } from 'intlayer';

/**
 * Builds a locale-prefixed pathname for redirects and same-origin navigation.
 *
 * The `url` argument is the loader's, not `request.url`, because under v8 the raw request URL keeps
 * React Router's `.data` suffix on data requests. A revalidation of `/es` then arrives as
 * `/es.data` and the locale segment matches nothing, so it silently falls back to the default
 * locale.
 */
export function localizePathname(url: URL, pathname: string): string {
  const locale = getLocaleFromPath(url.href) as LocalesValues;
  return getLocalizedUrl(pathname, locale);
}
