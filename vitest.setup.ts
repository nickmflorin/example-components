import type { ReactNode } from 'react';

import { vi } from 'vitest';

/* With `t` mocked below, each content declaration resolves to its plain English string, so literal
   getByText assertions keep working. */
const dictionaries: Record<string, unknown> = {};
for (const mod of Object.values(
  import.meta.glob('./src/**/*.content.ts', { eager: true }) as Record<
    string,
    { default: { content: unknown; key: string } }
  >,
)) {
  dictionaries[mod.default.key] = mod.default.content;
}

vi.mock('intlayer', () => ({
  configuration: {
    content: {
      fileExtensions: ['.content.ts', '.content.tsx', '.content.json'],
    },
  },
  getHTMLTextDir: vi.fn(() => 'ltr'),
  getIntlayer: vi.fn((key: string) => dictionaries[key] ?? {}),
  getLocaleFromPath: vi.fn(() => 'en'),
  getLocaleName: vi.fn((code: string) => code),
  getLocalizedUrl: vi.fn((p: string, locale: string) =>
    locale === 'en' ? p : `/${locale}${p === '/' ? '' : p}`,
  ),
  getPathWithoutLocale: vi.fn((p: string) => p),
  Locales: {
    CHINESE: 'zh',
    ENGLISH: 'en',
    FRENCH: 'fr',
    GERMAN: 'de',
    JAPANESE: 'ja',
    SPANISH: 'es',
  },
  t: vi.fn((translations: Record<string, string>) => translations.en),
  validatePrefix: vi.fn(() => ({ isValid: true })),
}));

vi.mock('react-intlayer', () => ({
  IntlayerProvider: ({ children }: { children: ReactNode }) => children,
  useIntlayer: vi.fn((key: string) => dictionaries[key] ?? {}),
  useLocale: vi.fn(() => ({
    availableLocales: ['en', 'es', 'fr', 'de', 'ja', 'zh'],
    locale: 'en',
    setLocale: vi.fn(),
  })),
}));
