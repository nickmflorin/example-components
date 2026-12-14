import { describe, expect, it } from 'vitest';

import type { InferredPageId, PageConfiguration, PagesConfiguration } from '../types';

import { InvalidDestinationError } from '../../../lib/navigation/errors';
import { configurePages } from '../configure-pages';
import {
  InvalidPageIdError,
  InvalidPageIdFormatError,
  MultiplePagesMatchPathError,
  NonUniquePageConfigurationError,
} from '../errors';
import { createPathRegex } from '../patterns';

const Pages = configurePages([
  {
    icon: 'library',
    id: 'library',
    labelKey: 'navLibrary',
    matcher: createPathRegex('/library', { isExact: true }),
    navigation: {
      activeMatcher: createPathRegex('/library'),
      enabled: true,
      location: 'primary',
      order: 2,
    },
    path: '/library',
  },
  {
    icon: 'graduation-cap',
    id: 'items',
    labelKey: 'navItems',
    matcher: createPathRegex('/items', { isExact: true }),
    navigation: {
      activeMatcher: [createPathRegex('/items'), createPathRegex('/rooms')],
      enabled: true,
      location: 'primary',
      order: 1,
    },
    path: '/items',
  },
  {
    id: 'item-detail',
    matcher: createPathRegex('/items/:key', { isExact: true }),
    navigation: null,
    path: '/items/:key',
  },
  {
    icon: 'brain',
    id: 'memory',
    labelKey: 'navMemory',
    matcher: createPathRegex('/memory', { isExact: true }),
    navigation: { activeMatcher: null, enabled: false, location: 'primary', order: 3 },
    path: '/memory',
  },
  {
    icon: 'lock',
    id: 'account',
    labelKey: 'navAccount',
    matcher: createPathRegex('/settings/account', { isExact: true }),
    navigation: { activeMatcher: null, enabled: true, location: 'settings', order: 1 },
    path: '/settings/account',
  },
  {
    id: 'transcript',
    matcher: createPathRegex('/history/:conversationId', { isExact: true }),
    navigation: null,
    path: '/history/:conversationId',
  },
]);

const DeclaredIds: Record<InferredPageId<typeof Pages>, true> = {
  account: true,
  library: true,
  memory: true,
  'item-detail': true,
  items: true,
  transcript: true,
};

const configureWidenedPages = (
  pages: PageConfiguration[],
): PagesConfiguration<PageConfiguration[]> => configurePages(pages);

const { constructPath, isPageActive, pageMatchesPath } = Pages;

describe('configurePages', () => {
  it('keeps every declared page, in declaration order', () => {
    expect(Pages.all.map(page => page.id)).toStrictEqual([
      'library',
      'items',
      'item-detail',
      'memory',
      'account',
      'transcript',
    ]);
  });

  it('infers the identifier union from the entries alone', () => {
    expect(Object.keys(DeclaredIds)).toHaveLength(6);
  });

  it('types a page path as the literal it was declared with', () => {
    expect(Pages.get('items').path satisfies '/items').toBe('/items');
  });

  it('hands back the properties the consumer declared beyond the constraint', () => {
    expect(Pages.get('items')).toStrictEqual(
      expect.objectContaining({ icon: 'graduation-cap', labelKey: 'navItems' }),
    );
  });

  it('substitutes a path parameter and types the result as the exact literal', () => {
    const path = Pages.constructPath('transcript', { conversationId: 'a1b2' });
    expect(path satisfies '/history/a1b2').toBe('/history/a1b2');
  });

  it('prepends a normalized prefix and types the result as the exact literal', () => {
    const path = Pages.constructPath('transcript', { conversationId: 'a1b2' }, { prefix: '//es/' });
    expect(path satisfies '/es/history/a1b2').toBe('/es/history/a1b2');
  });

  it.each<[string, '//en/' | '/en' | 'en']>([
    ['a bare segment', 'en'],
    ['one leading slash', '/en'],
    ['slashes on both ends', '//en/'],
  ])('prepends nothing for the default locale given as %s', (_label, prefix) => {
    const path = Pages.constructPath('transcript', { conversationId: 'a1b2' }, { prefix });
    expect(path satisfies '/history/a1b2').toBe('/history/a1b2');
  });

  it('keeps a prefix that only begins with the default locale', () => {
    const path = Pages.constructPath('transcript', { conversationId: 'a1b2' }, { prefix: 'en-gb' });
    expect(path satisfies '/en-gb/history/a1b2').toBe('/en-gb/history/a1b2');
  });

  it('prepends nothing for a prefix that holds only slashes', () => {
    const path = Pages.constructPath('transcript', { conversationId: 'a1b2' }, { prefix: '/' });
    expect(path satisfies '/history/a1b2').toBe('/history/a1b2');
  });

  it('orders a rail by its entries own order rather than by declaration order', () => {
    expect(Pages.navigation('primary').map(page => page.id)).toStrictEqual(['items', 'library']);
  });

  it('leaves a disabled entry out of its rail entirely', () => {
    expect(Pages.navigation('primary').map(page => page.id)).not.toContain('memory');
  });

  it('selects only the entries belonging to the rail it is asked for', () => {
    expect(Pages.navigation('settings').map(page => page.id)).toStrictEqual(['account']);
  });

  it('keeps the consumer properties on the entries it selects for a rail', () => {
    expect(Pages.navigation('primary').map(page => page.icon)).toStrictEqual([
      'graduation-cap',
      'library',
    ]);
  });

  it.each<[string, unknown, boolean]>([
    ['a declared identifier', 'items', true],
    ['an identifier the registry does not declare', 'item', false],
    ['a value that is not a string at all', 42, false],
    ['null', null, false],
  ])('decides that %s is a page identifier or is not', (_label, value, expected) => {
    expect.assertions(1);
    expect(Pages.isPageId(value)).toBe(expected);
  });

  it.each<[string, string, string | undefined]>([
    ['a page path exactly', '/items', 'items'],
    ['a dynamic page path', '/history/a1b2', 'transcript'],
    ['a page path beneath another page path', '/items/jane-doe', 'item-detail'],
    ['a page path with a trailing slash', '/items/', 'items'],
    ['a page path carrying a query string', '/items?tab=all', 'items'],
    ['a surface no page claims', '/rooms/jane-doe-1', undefined],
    ['a path below every declared page', '/items/jane-doe/notes', undefined],
    ['nothing the registry declares', '/checkout', undefined],
  ])('resolves %s to the page it is', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(Pages.resolvePage(pathname)?.id).toBe(expected);
  });

  it.each<[string, string, string[]]>([
    ['a page and the entry above it', '/items/jane-doe', ['items', 'item-detail']],
    ['an entry alone', '/items', ['items']],
    ['an entry reached through a second matcher', '/rooms/jane-doe-1', ['items']],
    ['a page whose entry declares no active matcher', '/settings/account', ['account']],
    ['a disabled entry, which is active but unrendered', '/memory', ['memory']],
    ['nothing at all', '/checkout', []],
  ])('reports %s as active', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(Pages.getActivePages(pathname).map(page => page.id)).toStrictEqual(expected);
  });

  it.each<[string, string, boolean]>([
    ['a pathname its entry stays lit across', '/items/jane-doe', true],
    ['a pathname a second matcher claims', '/rooms', true],
    ['a pathname belonging to another entry', '/library', false],
  ])('decides by identifier that items is active for %s', (_label, pathname, expected) => {
    expect.assertions(1);
    expect(Pages.isPageActive('items', pathname)).toBe(expected);
  });

  it('decides activeness for a page handed over directly', () => {
    expect(Pages.isPageActive(Pages.get('memory'), '/memory')).toBe(true);
  });

  it.each<[string, string, boolean]>([
    ['the page itself', '/items', true],
    ['a path beneath the page', '/items/jane-doe', false],
  ])(
    'decides by identifier that %s is the items page or is not',
    (_label, pathname, expected) => {
      expect.assertions(1);
      expect(Pages.pageMatchesPath('items', pathname)).toBe(expected);
    },
  );

  it('decides whether a pathname is a page handed over directly', () => {
    expect(Pages.pageMatchesPath(Pages.get('item-detail'), '/items/jane-doe')).toBe(true);
  });

  it.each<[string, () => unknown, unknown]>([
    [
      'constructPath',
      () => constructPath('item-detail', { key: 'jane-doe' }),
      '/items/jane-doe',
    ],
    ['isPageActive', () => isPageActive('items', '/items/jane-doe'), true],
    ['pageMatchesPath', () => pageMatchesPath('items', '/items'), true],
  ])('answers from %s once it is detached from the configuration', (_label, call, expected) => {
    expect.assertions(1);
    expect(call()).toBe(expected);
  });

  it('refuses a registry declaring one identifier twice', () => {
    expect(() =>
      configurePages([
        { id: 'items', matcher: /^\/items$/, navigation: null, path: '/items' },
        { id: 'items', matcher: /^\/roster$/, navigation: null, path: '/roster' },
      ]),
    ).toThrow(NonUniquePageConfigurationError);
  });

  it('refuses a registry declaring one path twice', () => {
    expect(() =>
      configurePages([
        { id: 'items', matcher: /^\/items$/, navigation: null, path: '/items' },
        { id: 'roster', matcher: /^\/items$/, navigation: null, path: '/items' },
      ]),
    ).toThrow(NonUniquePageConfigurationError);
  });

  it('refuses to resolve a pathname more than one page claims', () => {
    const overlapping = configurePages([
      { id: 'items', matcher: createPathRegex('/items'), navigation: null, path: '/items' },
      {
        id: 'item-roster',
        matcher: createPathRegex('/items'),
        navigation: null,
        path: '/roster',
      },
    ]);
    expect(() => overlapping.resolvePage('/items')).toThrow(MultiplePagesMatchPathError);
  });

  it.each<[string, string]>([
    ['one carrying capitals', 'Items'],
    ['one carrying an underscore', 'item_detail'],
    ['one opening with a digit', '1item'],
    ['one opening with a hyphen', '-items'],
  ])('refuses an identifier that is not hyphen-case, %s', (_label, id) => {
    expect.assertions(1);
    expect(() =>
      configurePages([{ id, matcher: /^\/items$/, navigation: null, path: '/items' }]),
    ).toThrow(InvalidPageIdFormatError);
  });

  it.each<[string, string]>([
    ['a single word', 'items'],
    ['several hyphenated words', 'settings-account'],
    ['a word carrying a digit', 'try2'],
  ])('accepts an identifier that is hyphen-case, %s', (_label, id) => {
    expect.assertions(1);
    expect(
      configurePages([{ id, matcher: /^\/items$/, navigation: null, path: '/items' }]).all,
    ).toHaveLength(1);
  });

  it.each<[string, `/${string}`]>([
    ['a path claiming one segment', '/items'],
    ['a path declaring a placeholder parameter', '/history/:conversationId'],
    ['the application root', '/'],
  ])('accepts a page declaring %s', (_label, path) => {
    expect.assertions(1);
    expect(
      configurePages([{ id: 'items', matcher: /^\/items$/, navigation: null, path }]).all,
    ).toHaveLength(1);
  });

  it.each<[string, `/${string}`]>([
    ['a second slash', '//cdn.example.com'],
    ['a backslash the browser normalizes into one', '/\\example.com'],
  ])('refuses a path opening an authority with %s', (_label, path) => {
    expect.assertions(1);
    expect(() =>
      configurePages([{ id: 'items', matcher: /^\/items$/, navigation: null, path }]),
    ).toThrow(InvalidDestinationError);
  });

  it('refuses an identifier no page declares when the registry is not a literal', () => {
    const widened = configureWidenedPages([
      { id: 'items', matcher: /^\/items$/, navigation: null, path: '/items' },
    ]);
    expect(() => widened.get('roster')).toThrow(InvalidPageIdError);
  });
});
