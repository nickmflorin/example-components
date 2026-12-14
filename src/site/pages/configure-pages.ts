import { isNonEmptyArray } from '@example/lib/typeguards';

import type { ConcretePath, PathParameters, PrefixedPath } from './patterns';
import type {
  ConstructPathOptions,
  NavigatedPage,
  PageConfiguration,
  PageId,
  PageNavigationLocation,
  PagePath,
  PagesConfiguration,
  PageWithId,
} from './types';

import { DEFAULT_LOCALE } from '../../i18n/config';
import { assertDestination } from '../../lib/navigation/typeguards';

import {
  hasSeveral,
  InvalidPageIdError,
  InvalidPageIdFormatError,
  MultiplePagesMatchPathError,
  NonUniquePageConfigurationError,
} from './errors';
import { constructConcretePath, normalizePathPrefix } from './patterns';
import { isPageActive as detachedIsPageActive } from './util';

const DefaultLocalePrefix = normalizePathPrefix(DEFAULT_LOCALE);

const HyphenCaseRegex = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

const isHyphenCase = (value: string): boolean => HyphenCaseRegex.test(value);

const findDuplicates = (values: readonly string[]): string[] => [
  ...new Set(values.filter((value, index) => values.indexOf(value) !== index)),
];

/**
 * Constructs a valid {@link PagesConfiguration} object using the provided pages configuration
 * array, `T`, after ensuring that the provided array is valid.
 *
 * An invalid array stops the application from starting or building. Validation cannot establish
 * that the matchers the pages declare partition the pathnames between them, because that is a
 * property of the regular expressions rather than of the declaration, so
 * {@link PagesConfiguration.resolvePage} reports a pathname claimed by more than one page instead.
 *
 * The constraint is a lower bound rather than a complete shape, so whatever a consuming application
 * declares beyond {@link PageConfiguration} survives on `T` and is returned by
 * {@link PagesConfiguration.get}.
 *
 * @param {T} pages
 *   Every page the application serves, whether or not it appears on a rail.
 *
 * @throws {NonUniquePageConfigurationError}
 *   If duplicate values are detected for unique fields in the configuration.
 * @throws {InvalidPageIdFormatError} If a page declares an identifier that is not hyphen-case.
 * @throws {InvalidDestinationError}
 *   If a page declares a path that is not an absolute path. The leading slash the type requires
 *   does not establish one on its own, because a value opening an authority carries it too.
 *
 * @returns {PagesConfiguration<T>} The read surface over the provided pages.
 */
export const configurePages = <const T extends readonly PageConfiguration[]>(
  pages: T,
): PagesConfiguration<T> => {
  const duplicateIds = findDuplicates(pages.map(page => page.id));
  if (isNonEmptyArray(duplicateIds)) {
    throw new NonUniquePageConfigurationError('id', duplicateIds);
  }

  const duplicatePaths = findDuplicates(pages.map(page => page.path));
  if (isNonEmptyArray(duplicatePaths)) {
    throw new NonUniquePageConfigurationError('path', duplicatePaths);
  }

  const invalidIds = pages.map(page => page.id).filter(id => !isHyphenCase(id));
  if (isNonEmptyArray(invalidIds)) {
    throw new InvalidPageIdFormatError(invalidIds);
  }

  for (const page of pages) {
    assertDestination(page.path, 'absolute-path');
  }

  const get = <I extends PageId<T>>(id: I): PageWithId<T, I> => {
    const page = pages.find((candidate): candidate is PageWithId<T, I> => candidate.id === id);
    if (page === undefined) {
      throw new InvalidPageIdError(id);
    }
    return page;
  };

  const isPageId = (value: unknown): value is PageId<T> => pages.some(page => page.id === value);
  return {
    all: pages,
    constructPath<
      I extends PageId<T>,
      const Params extends PathParameters<PagePath<T, I>>,
      const Prefix extends string = '',
    >(
      id: I,
      params: Params & Readonly<Record<string, string>>,
      options?: ConstructPathOptions<Prefix>,
    ): PrefixedPath<Prefix, ConcretePath<PagePath<T, I>, Params>> {
      const path = constructConcretePath<PagePath<T, I>, Params>(get(id).path, params);
      /* The routed prefix and the concrete path are the two halves the return type joins; `Prefix`
         is unresolved here, so the checker cannot connect the runtime join to the template type. */
      const prefix: '' | `/${string}` = normalizePathPrefix(options?.prefix ?? '');
      const routedPrefix: '' | `/${string}` = prefix === DefaultLocalePrefix ? '' : prefix;
      return `${routedPrefix}${path}` as PrefixedPath<Prefix, ConcretePath<PagePath<T, I>, Params>>;
    },
    get,
    getActivePages(pathname: string): readonly T[number][] {
      return pages.filter(page => detachedIsPageActive(page, pathname));
    },
    isPageActive(page: PageId<T> | T[number], pathname: string): boolean {
      return detachedIsPageActive(isPageId(page) ? get(page) : page, pathname);
    },
    isPageId,
    navigation<L extends PageNavigationLocation<T>>(location: L): readonly NavigatedPage<T, L>[] {
      return pages
        .filter((page): page is NavigatedPage<T, L> => page.navigation?.location === location)
        .filter(page => page.navigation.enabled)
        .sort((first, second) => first.navigation.order - second.navigation.order);
    },
    pageMatchesPath(page: PageId<T> | T[number], pathname: string): boolean {
      return (isPageId(page) ? get(page) : page).matcher.test(pathname);
    },
    resolvePage(pathname: string): T[number] | undefined {
      const matched = pages.filter(page => page.matcher.test(pathname));
      const ids = matched.map(page => page.id);
      if (hasSeveral(ids)) {
        throw new MultiplePagesMatchPathError(pathname, ids);
      }
      return matched.at(0);
    },
  };
};
