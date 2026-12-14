import { useCallback } from 'react';
import type { NavigateOptions, To } from 'react-router';
import { useNavigate } from 'react-router';

import { useLocale } from 'react-intlayer';

import { localizeTo } from './localize-to';

/**
 * Returns a navigate function that prefixes an internal target with the active locale.
 *
 * The returned function is referentially stable, as React Router's own `useNavigate` result is. A
 * consumer written against React Router's guarantee lists the navigate function in a dependency
 * array, so a wrapper that produced a new function on every render would re-fire every such effect
 * on every render.
 *
 * @deprecated
 *   Imperative navigation reaches for the router directly, which this package is giving up. Declare
 *   the hook in the consuming application, where both the router and the locale already live.
 */
export const useLocalizedNavigate = (): ((to: To, options?: NavigateOptions) => void) => {
  const navigate = useNavigate();
  const { locale } = useLocale();
  return useCallback(
    (to: To, options?: NavigateOptions) => {
      navigate(localizeTo(to, locale), options);
    },
    [navigate, locale],
  );
};
