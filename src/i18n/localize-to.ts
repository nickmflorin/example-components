import type { To } from 'react-router';

import { getLocalizedUrl } from 'intlayer';

import type { LocalesValues } from 'intlayer';

const isExternalLink = (to: string) => /^(https?:)?\/\//.test(to);

/**
 * Prefixes an internal destination with the active locale, leaving an external one untouched.
 *
 * @deprecated
 *   Declare it beside `useLocalizedNavigate`, its only caller, in the consuming application.
 */
export const localizeTo = (to: To, locale: LocalesValues): To => {
  if (typeof to === 'string') {
    if (isExternalLink(to)) {
      return to;
    }
    return getLocalizedUrl(to, locale);
  }

  if (isExternalLink(to.pathname ?? '')) {
    return to;
  }
  return {
    ...to,
    pathname: getLocalizedUrl(to.pathname ?? '/', locale),
  };
};
