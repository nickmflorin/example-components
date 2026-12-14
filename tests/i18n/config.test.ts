import { describe, expect, it } from 'vitest';

import {
  baseIntlayerConfig,
  DEFAULT_LOCALE,
  isSupportedLocaleParam,
  LOCALES,
  toIntlayerLocale,
} from '../../src/i18n/config/config';

describe('i18n config', () => {
  it('declares six locales with English default', () => {
    expect(LOCALES).toHaveLength(6);
    expect(LOCALES).toStrictEqual(['en', 'es', 'fr', 'de', 'ja', 'zh']);
    expect(DEFAULT_LOCALE).toBe('en');
  });

  it('base config uses prefix-no-default routing and static dictionaries', () => {
    expect(baseIntlayerConfig.routing.mode).toBe('prefix-no-default');
    expect(baseIntlayerConfig.dictionary.importMode).toBe('static');
    expect(baseIntlayerConfig.internationalization.defaultLocale).toBe('en');
    expect(baseIntlayerConfig.internationalization.locales).toStrictEqual([...LOCALES]);
    expect(baseIntlayerConfig.editor.enabled).toBe(false);
  });
});

describe('isSupportedLocaleParam', () => {
  it('accepts an undefined param (default-locale URL)', () => {
    expect(isSupportedLocaleParam(undefined)).toBe(true);
  });

  it('accepts every supported locale', () => {
    for (const locale of LOCALES) {
      expect(isSupportedLocaleParam(locale)).toBe(true);
    }
  });

  it('rejects unsupported and non-locale segments', () => {
    expect(isSupportedLocaleParam('xx')).toBe(false);
    expect(isSupportedLocaleParam('garbage')).toBe(false);
  });
});

describe('toIntlayerLocale', () => {
  it('passes supported locales through', () => {
    expect(toIntlayerLocale('ja')).toBe('ja');
    expect(toIntlayerLocale('en')).toBe('en');
  });

  it('narrows unknown segments and undefined to undefined', () => {
    expect(toIntlayerLocale('garbage')).toBeUndefined();
    expect(toIntlayerLocale(undefined)).toBeUndefined();
  });
});
