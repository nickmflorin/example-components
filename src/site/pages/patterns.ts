import type { WithoutLeadingSlashes, WithoutTrailingSlashes } from '@example/lib/types';
import { removeLeadingSlashes, removeTrailingSlashes } from '@example/lib/urls';

import type { DEFAULT_LOCALE } from '../../i18n/config';

import { UnsubstitutedPlaceholderError } from './errors';

const PlaceholderPrefix = ':';

const PathSeparator = '/';

type PlaceholderName<S extends string> = S extends `:${infer Name}` ? Name : never;

/**
 * Extracts the parameter names the placeholder segments of a path pattern declare.
 */
export type PathParameterName<P extends string> = P extends `${infer Segment}/${infer Rest}`
  ? PathParameterName<Rest> | PlaceholderName<Segment>
  : PlaceholderName<P>;

/**
 * Maps a path pattern to the parameters object required to turn it into a concrete path.
 *
 * A pattern declaring no placeholders produces `Record<never, string>`, which every object
 * satisfies, so a static path takes an empty object rather than a second signature.
 */
export type PathParameters<P extends string> = Record<PathParameterName<P>, string>;

type SubstitutedSegment<S extends string, Params> = S extends `:${infer Name}`
  ? Name extends keyof Params
    ? Params[Name] extends string
      ? Params[Name]
      : string
    : string
  : S;

/**
 * Replaces each placeholder of a path pattern with the value supplied for it.
 *
 * The result is the exact literal when the supplied values are literals and the template form,
 * `/history/${string}`, when they are plain strings, so a caller handed the result knows which path
 * family it holds.
 */
export type ConcretePath<P extends string, Params> = P extends `${infer Segment}/${infer Rest}`
  ? `${SubstitutedSegment<Segment, Params>}/${ConcretePath<Rest, Params>}`
  : SubstitutedSegment<P, Params>;

type StrippedPathPrefix<P extends string> = WithoutTrailingSlashes<WithoutLeadingSlashes<P>>;

/**
 * Normalizes a path prefix to exactly one leading slash and no trailing slash, or to the empty
 * string for a prefix that holds nothing but slashes.
 *
 * A prefix typed as a plain `string` could still hold only slashes at runtime, so it resolves to
 * either form rather than claiming the slash.
 */
export type NormalizedPathPrefix<P extends string> = string extends P
  ? '' | `/${string}`
  : StrippedPathPrefix<P> extends ''
    ? ''
    : `/${StrippedPathPrefix<P>}`;

type RoutedPathPrefix<P extends string> = string extends P
  ? NormalizedPathPrefix<P>
  : P extends string
    ? StrippedPathPrefix<P> extends typeof DEFAULT_LOCALE
      ? ''
      : NormalizedPathPrefix<P>
    : never;

/**
 * Prepends a normalized prefix to a concrete path, or no prefix where it is the default locale's,
 * which routing serves unprefixed.
 */
export type PrefixedPath<
  Prefix extends string,
  Path extends string,
> = `${RoutedPathPrefix<Prefix>}${Path}`;

/**
 * Normalizes a path prefix to exactly one leading slash and no trailing slash, so it joins a path
 * without doubling or dropping the slash between them.
 *
 * @param {P} prefix The prefix, with any number of leading and trailing slashes.
 *
 * @returns {NormalizedPathPrefix<P>}
 *   The normalized prefix, or the empty string for a prefix that holds nothing but slashes.
 */
export const normalizePathPrefix = <P extends string>(prefix: P): NormalizedPathPrefix<P> => {
  const stripped = removeTrailingSlashes(removeLeadingSlashes(prefix));
  return (stripped === '' ? '' : `/${stripped}`) as NormalizedPathPrefix<P>;
};

const escapeRegExpSegment = (segment: string): string =>
  segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const PlaceholderSegmentPattern = '[^/]+';

const QueryStringSuffix = '(?:\\?[^/]*)?';

const LeadingPathEnd = `(?:/|${QueryStringSuffix}$)`;

const ExactPathEnd = `/?${QueryStringSuffix}$`;

/**
 * Maps each of a pattern's placeholders to the values it refuses.
 *
 * The values are keyed rather than listed flat, so a pattern carrying more than one placeholder
 * says which of them an excluded value belongs to: `/programs/:programId/levels/:levelId` can
 * refuse `all` as a level without also refusing it as a program. The keys are the pattern's own
 * placeholder names, so a name the pattern does not declare fails to compile.
 */
export type ExcludedPathParameters<P extends string> = Readonly<
  Partial<Record<PathParameterName<P>, readonly string[] | string>>
>;

export interface PathRegexOptions<P extends string> {
  /**
   * The values each placeholder refuses to match, so a literal sibling wins over the placeholder
   * that would otherwise swallow it, as when `/items/all` stays its own page beside
   * `/items/:key`.
   */
  readonly excludeParams?: ExcludedPathParameters<P>;
  /**
   * Whether the pattern's last segment ends the match.
   *
   * An exact regex answers which page a pathname *is*, so `/items` admits `/items` and refuses
   * `/items/jane-doe`. The default answers which entry a pathname lights up, so `/items`
   * admits both. A trailing slash and a query string are tolerated either way.
   *
   * @default false
   */
  readonly isExact?: boolean;
}

const readExcludedValues = (
  name: string,
  excluded: Readonly<Record<string, readonly string[] | string | undefined>>,
): readonly string[] => {
  const value = excluded[name];
  if (value === undefined) {
    return [];
  }
  return typeof value === 'string' ? [value] : value;
};

/**
 * Builds the sub-pattern one placeholder segment matches.
 *
 * The exclusion is anchored to the segment's own end rather than merely to its start, so refusing
 * `all` refuses `/items/all` and still admits `/items/allison`.
 */
const createPlaceholderPattern = (excluded: readonly string[]): string =>
  excluded.length === 0
    ? PlaceholderSegmentPattern
    : `(?!(?:${excluded.map(escapeRegExpSegment).join('|')})(?:/|$))${PlaceholderSegmentPattern}`;

/**
 * Builds the regular expression deciding whether a pathname belongs to a path pattern.
 *
 * A `:param` placeholder matches exactly one segment and the match always anchors at the start, so
 * `/items` never admits `/itemization` and `/items/:key` never admits `/items`. What
 * {@link PathRegexOptions.isExact} changes is where the match is allowed to end.
 */
export const createPathRegex = <P extends string>(
  pattern: P,
  options?: PathRegexOptions<P>,
): RegExp => {
  const excluded: Readonly<Record<string, readonly string[] | string | undefined>> =
    options?.excludeParams ?? {};
  return new RegExp(
    `^${pattern
      .split(PathSeparator)
      .map(segment =>
        segment.startsWith(PlaceholderPrefix)
          ? createPlaceholderPattern(
              readExcludedValues(segment.slice(PlaceholderPrefix.length), excluded),
            )
          : escapeRegExpSegment(segment),
      )
      .join(PathSeparator)}${options?.isExact === true ? ExactPathEnd : LeadingPathEnd}`,
  );
};

/**
 * Returns the names of the placeholders a path pattern declares, in the order they appear.
 */
export const parsePathParameterNames = (pattern: string): string[] =>
  pattern
    .split(PathSeparator)
    .filter(segment => segment.startsWith(PlaceholderPrefix))
    .map(segment => segment.slice(PlaceholderPrefix.length));

const substituteSegment = (
  segment: string,
  params: Readonly<Partial<Record<string, string>>>,
): string => {
  if (!segment.startsWith(PlaceholderPrefix)) {
    return segment;
  }
  const name = segment.slice(PlaceholderPrefix.length);
  const value: (typeof params)[string] | undefined = params[name];
  const substituted = value === undefined ? '' : value.trim();
  return substituted.length === 0 ? segment : encodeURIComponent(substituted);
};

/**
 * Narrows a substituted path to the concrete path its pattern and parameters describe.
 *
 * The check is that no placeholder survived the substitution, which is what separates a path every
 * parameter was supplied for from one that silently kept a `:name` segment.
 */
const isConcretePath = <P extends string, Params>(
  candidate: string,
): candidate is ConcretePath<P, Params> =>
  !candidate.split(PathSeparator).some(segment => segment.startsWith(PlaceholderPrefix));

/**
 * Substitutes the supplied parameters into a path pattern, yielding the concrete path.
 *
 * @param {P} pattern
 *   The path pattern whose placeholder segments are replaced.
 * @param {Params} params
 *   The value for each placeholder the pattern declares. A value that is absent, empty or entirely
 *   whitespace is treated as missing rather than substituted, so it fails here instead of producing
 *   a URL carrying a literal `:name` segment. A value is percent-encoded as one segment, so a `/`,
 *   `?` or `#` it carries cannot reach past the segment it fills.
 *
 * @throws {UnsubstitutedPlaceholderError} If any placeholder survives the substitution.
 *
 * @returns {ConcretePath<P, Params>} The pattern with every placeholder replaced.
 */
export const constructConcretePath = <P extends string, const Params extends PathParameters<P>>(
  pattern: P,
  params: Params & Readonly<Record<string, string>>,
): ConcretePath<P, Params> => {
  const path = pattern
    .split(PathSeparator)
    .map(segment => substituteSegment(segment, params))
    .join(PathSeparator);
  if (!isConcretePath<P, Params>(path)) {
    throw new UnsubstitutedPlaceholderError(pattern, path);
  }
  return path;
};
