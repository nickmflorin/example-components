import { Locales } from 'intlayer';

import type { IntlayerConfig, LocalesValues } from 'intlayer';

export const LOCALES = [
  Locales.ENGLISH,
  Locales.SPANISH,
  Locales.FRENCH,
  Locales.GERMAN,
  Locales.JAPANESE,
  Locales.CHINESE,
] as const;

export const DEFAULT_LOCALE = Locales.ENGLISH;

/**
 * Checks the optional `($locale)` route param strictly.
 *
 * Intlayer's `validatePrefix` treats a segment not shaped like a locale (such as "garbage") as "no
 * prefix" and returns valid, but any defined param must be one of the supported locales, so a junk
 * single-segment URL returns a 404 instead of rendering the index under the default locale.
 */
export function isSupportedLocaleParam(locale: string | undefined): boolean {
  if (locale === undefined) {
    return true;
  }
  return (LOCALES as readonly string[]).includes(locale);
}

/**
 * Narrows an arbitrary route segment to a supported locale, falling back to undefined for an
 * unknown value, which is intlayer's default-locale behavior.
 */
export function toIntlayerLocale(locale: string | undefined): LocalesValues | undefined {
  return locale !== undefined && (LOCALES as readonly string[]).includes(locale)
    ? locale
    : undefined;
}

/* Shared base that each app's intlayer.config.ts spreads. */
export const baseIntlayerConfig = {
  build: {
    checkTypes: false,
    minify: true,
    purge: true,
  },
  dictionary: {
    importMode: 'static',
  },
  editor: {
    enabled: false,
  },
  internationalization: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...LOCALES],
  },
  routing: {
    mode: 'prefix-no-default',
  },
} satisfies Partial<IntlayerConfig>;
