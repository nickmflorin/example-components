import type { ConcretePath, PathParameters, PrefixedPath } from './patterns';

/**
 * Defines the options {@link PagesConfiguration.constructPath} reads.
 */
export interface ConstructPathOptions<Prefix extends string = string> {
  /**
   * A segment prepended to the path, such as a locale, normalized to one leading slash and no
   * trailing slash before it is joined. The default locale adds no segment, because routing serves
   * it unprefixed.
   */
  readonly prefix?: Prefix;
}

/**
 * Defines the form a page's matcher takes.
 *
 * The matcher is a regular expression rather than a predicate, so a registry stays serializable
 * data: a function cannot be compared, printed in a rejection, or read by a specification that
 * checks the registry against the routes the application serves.
 */
export type PageMatcher = RegExp;

/**
 * Defines the form an entry's active-state matcher takes, which is one matcher or several.
 */
export type ActivePageMatcher = PageMatcher | readonly PageMatcher[];

/**
 * Defines the properties a page's navigation entry configures, which are the properties of
 * appearing on a rail rather than of being any particular application's page.
 *
 * A page that appears on no rail declares `null` in place of this object, and whatever an entry
 * needs beyond these members (an icon, copy keys) is the consuming application's own and is carried
 * through untouched.
 */
export interface PageNavigationConfiguration {
  /**
   * The matcher, or matchers, deciding whether the page is in an "active" state, in which the
   * navigation elements corresponding to the page (such as a tab or an item in a side navigation
   * component) are highlighted.
   *
   * Where the value is `null`, the page's own {@link PageConfiguration.matcher} alone decides
   * whether the page is in an "active" state.
   */
  readonly activeMatcher: ActivePageMatcher | null;
  /**
   * Whether the entry is rendered on its rail at all. An entry that is not enabled is absent from
   * the rail rather than rendered in a disabled state, so a surface ships by flipping this value
   * rather than by editing the rail.
   */
  readonly enabled: boolean;
  /**
   * The rail that the entry belongs to, from the set of locations the consuming application
   * declares.
   */
  readonly location: string;
  /**
   * The entry's position on its rail, in ascending order. Ordering is applied per location, so two
   * entries belonging to different rails may declare the same value.
   */
  readonly order: number;
}

/**
 * Defines the general configurable properties of a given page in the application, in terms that are
 * meaningful to every environment that has to recognize a page by its identifier and its pathname.
 *
 * This is a lower bound rather than a complete shape: a consuming application's entries carry
 * whatever else they need, and those additions survive on the configuration's inferred type rather
 * than being widened away.
 */
export interface PageConfiguration<
  N extends PageNavigationConfiguration = PageNavigationConfiguration,
> {
  /**
   * A unique identifier for the page.
   *
   * An identifier that is not unique across the configuration makes {@link configurePages} throw a
   * {@link NonUniquePageConfigurationError}.
   */
  readonly id: string;
  /**
   * The matcher deciding whether a given pathname matches the page, defined so that a pathname can
   * only ever match one page at a time.
   *
   * The matcher is declared rather than derived from the page's path, because how narrowly a page
   * claims a pathname is the page's own decision: most pages want an exact match, an alias wants to
   * admit a whole tree, and a landing route wants to admit a bare prefix. Build it with
   * {@link createPathRegex}, whose options carry each of those cases.
   */
  readonly matcher: PageMatcher;
  /**
   * The page's place on a rail, {@link PageNavigationConfiguration}, or `null` where the page
   * appears on no rail at all. Such a page is in the configuration for its path and its matching
   * alone.
   */
  readonly navigation: N | null;
  /**
   * The pathname, rooted at the application, used to navigate to the page.
   *
   * Dynamic path segments take placeholder parameters, such as `:conversationId`.
   *
   * The type constrains the leading character alone, so `//cdn.example.com` and `/\example.com`
   * both satisfy it and neither is a path: a second slash, or a backslash the browser normalizes
   * into one, opens an authority that resolves off-site. The type cannot refuse those, so
   * {@link configurePages} does it at configuration time instead.
   *
   * A path that is not unique across the configuration makes {@link configurePages} throw a
   * {@link NonUniquePageConfigurationError}.
   */
  readonly path: `/${string}`;
}

/**
 * Defines the union of identifiers declared by the pages in {@link T}.
 */
export type PageId<T extends readonly PageConfiguration[]> = T[number]['id'];

/**
 * Resolves the page in {@link T} whose `id` matches {@link I}.
 *
 * The `I extends unknown` clause makes this distribute over {@link I}. For a concrete or union
 * identifier the result is unchanged, but for a generic identifier parameter the conditional's
 * apparent type is computed against that constraint, so the lookup narrows to the matching subset
 * rather than widening to every page.
 */
export type PageWithId<
  T extends readonly PageConfiguration[],
  I extends PageId<T>,
> = I extends unknown ? Extract<T[number], { readonly id: I }> : never;

/**
 * Resolves the path literal declared by the page in {@link T} whose `id` matches {@link I}.
 */
export type PagePath<T extends readonly PageConfiguration[], I extends PageId<T>> = PageWithId<
  T,
  I
>['path'];

/**
 * Defines the union of rails that the pages in {@link T} declare navigation entries for.
 */
export type PageNavigationLocation<T extends readonly PageConfiguration[]> = NonNullable<
  T[number]['navigation']
>['location'];

/**
 * Resolves the pages in {@link T} whose navigation entries belong to the rail {@link L}.
 *
 * The selection narrows out of {@link T} rather than widening to {@link PageConfiguration}, so the
 * properties a consuming application declared on its own entries survive it.
 */
export type NavigatedPage<
  T extends readonly PageConfiguration[],
  L extends PageNavigationLocation<T>,
> = Extract<T[number], { readonly navigation: { readonly location: L } }>;

/**
 * Defines the properties and methods of a set of configured pages, {@link PageConfiguration}.
 */
export interface PagesConfiguration<T extends readonly PageConfiguration[]> {
  /**
   * Every page the configuration was constructed with, in the order they were declared.
   */
  readonly all: T;
  /**
   * Constructs the concrete path, {@link ConcretePath}, associated with the page identified by the
   * provided ID, {@link I}, using the provided path parameters, {@link Params}, to replace the
   * placeholder strings in the path associated with that page.
   *
   * @param {I} id The ID of the page for which the path is to be constructed.
   * @param {Params} params
   *   The path parameters that are required to populate the placeholders in the page's associated
   *   path string.
   * @param {ConstructPathOptions<Prefix>} [options] How the constructed path is prefixed.
   *
   * @returns {PrefixedPath<Prefix, ConcretePath<PagePath<T, I>, Params>>}
   *   The concrete path associated with the page identified by the ID {@link I}, with its
   *   placeholders replaced by the actual values defined in the provided {@link Params}, and the
   *   normalized prefix ahead of it when one is given, unless it is the default locale's.
   */
  constructPath<
    I extends PageId<T>,
    const Params extends PathParameters<PagePath<T, I>>,
    const Prefix extends string = '',
  >(
    id: I,
    params: Params & Readonly<Record<string, string>>,
    options?: ConstructPathOptions<Prefix>,
  ): PrefixedPath<Prefix, ConcretePath<PagePath<T, I>, Params>>;
  /**
   * Obtains the page associated with the provided page ID, {@link I}.
   *
   * @throws {InvalidPageIdError} If the configuration declares no page with the provided ID.
   */
  get<I extends PageId<T>>(id: I): PageWithId<T, I>;
  /**
   * Resolves every page the pathname leaves active, in the order the pages were declared.
   *
   * A page and the entry above it are both active for a pathname beneath them, so the caller
   * decides which of them a rail highlights.
   */
  getActivePages(pathname: string): readonly T[number][];
  /**
   * Checks whether the page, or the page with the given ID, is active for the pathname. A page is
   * active for a pathname by the `activeMatcher` of its navigation entry, or by the page's own
   * `matcher` where that entry declares none.
   */
  isPageActive(page: PageId<T> | T[number], pathname: string): boolean;
  /**
   * Narrows a value to a valid page ID for a page in the set of pages that the
   * {@link PagesConfiguration} object was constructed with.
   */
  isPageId(value: unknown): value is PageId<T>;
  /**
   * Returns the enabled navigation entries belonging to the rail {@link L}, in ascending order of
   * the position each entry declares. An entry that is not enabled is absent from the result rather
   * than present and flagged.
   */
  navigation<L extends PageNavigationLocation<T>>(location: L): readonly NavigatedPage<T, L>[];
  /**
   * Checks whether the pathname matches the page, or the page with the given ID, by that page's
   * {@link PageConfiguration.matcher}.
   */
  pageMatchesPath(page: PageId<T> | T[number], pathname: string): boolean;
  /**
   * Resolves the page the pathname corresponds to, or `undefined` where the configuration declares
   * no page for it.
   *
   * @throws {MultiplePagesMatchPathError}
   *   If more than one page's matcher claims the provided pathname, which means at least one of
   *   those matchers is declared more broadly than the page it belongs to.
   */
  resolvePage(pathname: string): T[number] | undefined;
}

/**
 * Resolves the page type held by a constructed configuration, {@link C}.
 */
export type InferredPage<C extends PagesConfiguration<readonly PageConfiguration[]>> =
  C['all'][number];

/**
 * Resolves the union of page identifiers declared by a constructed configuration, {@link C}.
 */
export type InferredPageId<C extends PagesConfiguration<readonly PageConfiguration[]>> =
  C['all'][number]['id'];

/**
 * Resolves the path parameters the page identified by {@link I} in a constructed configuration,
 * {@link C}, takes: the ones `constructPath` requires for it.
 */
export type InferredPageParameters<
  C extends PagesConfiguration<readonly PageConfiguration[]>,
  I extends InferredPageId<C>,
> = PathParameters<PagePath<C['all'], I>>;
