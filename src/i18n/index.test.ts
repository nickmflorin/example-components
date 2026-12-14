import { describe, expect, it } from 'vitest';

import * as i18n from '.';

describe('i18n barrel', () => {
  it.each(['LOCALES', 'DEFAULT_LOCALE', 'baseIntlayerConfig'] as const)('re-exports %s', name => {
    expect(i18n[name]).toBeDefined();
  });

  it.each([
    'isSupportedLocaleParam',
    'intlayerText',
    'localizePathname',
    'useLocalizedNavigate',
  ] as const)('re-exports the %s function', name => {
    expect(i18n[name]).toBeTypeOf('function');
  });
});
