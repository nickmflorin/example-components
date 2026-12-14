const InternalDestinationKeys = ['absolute-path', 'fragment-id', 'query-string'] as const;

const ExternalDestinationKeys = ['absolute-url', 'opaque-uri', 'protocol-relative-url'] as const;

export const DestinationKeys = [...InternalDestinationKeys, ...ExternalDestinationKeys] as const;

export type InternalDestinationKey = (typeof InternalDestinationKeys)[number];

export type ExternalDestinationKey = (typeof ExternalDestinationKeys)[number];

export type DestinationKey = (typeof DestinationKeys)[number];

/**
 * Defines the keys each {@link DestinationType} includes.
 */
export const DestinationTypes = {
  'absolute-path': ['absolute-path'],
  'absolute-url': ['absolute-url'],
  external: ExternalDestinationKeys,
  'fragment-id': ['fragment-id'],
  internal: InternalDestinationKeys,
  'opaque-uri': ['opaque-uri'],
  'protocol-relative-url': ['protocol-relative-url'],
  'query-string': ['query-string'],
} as const satisfies { readonly [TKey in DestinationKey]: readonly [TKey] } & {
  readonly external: typeof ExternalDestinationKeys;
  readonly internal: typeof InternalDestinationKeys;
};

/**
 * Defines the specific form of a destination, which is either a single {@link DestinationKey} or a
 * group of {@link DestinationKey}s.
 */
export type DestinationType = keyof typeof DestinationTypes;

export type DestinationKeyOf<TType extends DestinationType> =
  (typeof DestinationTypes)[TType][number];

/**
 * Defines the shape of a path rooted at the application.
 *
 * The pattern matches a leading `/` that is not followed by a second `/` or by a `\`, and
 * constrains nothing beyond those first two characters.
 *
 * The lookahead is what separates this key from {@link ProtocolRelativeUrlRegex}: a second slash
 * makes the rest of the value an authority rather than a path, and a backslash does the same once
 * the browser has normalized it.
 *
 * @example
 * AbsolutePathRegex.test('/history/42');
 * // => true
 *
 * @example
 * AbsolutePathRegex.test('//cdn.example.com');
 * // => false
 */
const AbsolutePathRegex = /^\/(?![/\\])/;

/**
 * Defines the shape of a destination that changes only the query.
 *
 * The pattern matches a leading `?` and constrains nothing after it.
 *
 * @example
 * QueryStringRegex.test('?page=2');
 * // => true
 *
 * @example
 * QueryStringRegex.test('/history?page=2');
 * // => false
 */
const QueryStringRegex = /^\?/;

/**
 * Defines the shape of a destination that changes only the fragment.
 *
 * The pattern matches a leading `#` and constrains nothing after it.
 *
 * @example
 * FragmentIdRegex.test('#transcript');
 * // => true
 *
 * @example
 * FragmentIdRegex.test('/history#transcript');
 * // => false
 */
const FragmentIdRegex = /^#/;

/**
 * Defines the shape of a scheme-qualified URL with an authority.
 *
 * The pattern matches a scheme (a letter followed by any number of letters, digits, `+`, `-` and
 * `.`), then `://`, in either case, and constrains nothing after the authority's opening slashes.
 *
 * @example
 * AbsoluteUrlRegex.test('https://example.com/logo.svg');
 * // => true
 *
 * @example
 * AbsoluteUrlRegex.test('mailto:item@example.com');
 * // => false
 */
const AbsoluteUrlRegex = /^[a-z][a-z\d+\-.]*:\/\//i;

/**
 * Defines the shape of a scheme-qualified URI with no authority.
 *
 * The pattern matches the same scheme grammar {@link AbsoluteUrlRegex} does, followed by a `:` that
 * no `//` follows, which is the whole of what separates a URI carrying no authority from a URL
 * carrying one.
 *
 * The operating system handles such a URI rather than the browser, so it leaves the application
 * without ever resolving to a document.
 *
 * @example
 * OpaqueUriRegex.test('mailto:item@example.com');
 * // => true
 *
 * @example
 * OpaqueUriRegex.test('https://example.com');
 * // => false
 */
const OpaqueUriRegex = /^[a-z][a-z\d+\-.]*:(?!\/\/)/i;

/**
 * Defines the shape of a URL that inherits the current scheme.
 *
 * The pattern matches two leading characters, each of them either `/` or `\`, so `//`, `/\`, `\/`
 * and `\\` all match, and constrains nothing after them.
 *
 * A backslash is accepted in either position because browsers normalize one to a forward slash
 * while resolving the authority, which makes `/\example.com` an off-site navigation that reads as a
 * local path.
 *
 * @example
 * ProtocolRelativeUrlRegex.test('/\\example.com');
 * // => true
 *
 * @example
 * ProtocolRelativeUrlRegex.test('/history/42');
 * // => false
 */
const ProtocolRelativeUrlRegex = /^[/\\]{2}/;

/**
 * Defines the pattern that recognizes each destination key.
 *
 * The keys are mutually exclusive, so at most one pattern matches any value and the order they are
 * tested in does not change the result.
 */
export const DestinationKeyRegexes: Record<DestinationKey, RegExp> = {
  'absolute-path': AbsolutePathRegex,
  'absolute-url': AbsoluteUrlRegex,
  'fragment-id': FragmentIdRegex,
  'opaque-uri': OpaqueUriRegex,
  'protocol-relative-url': ProtocolRelativeUrlRegex,
  'query-string': QueryStringRegex,
};

declare const DestinationBrand: unique symbol;

type Branded<TPath extends string, TKey extends DestinationKey> = TPath & {
  readonly [DestinationBrand]: TKey;
};

export type AbsolutePath = Branded<`/${string}`, 'absolute-path'>;

export type QueryString = Branded<`?${string}`, 'query-string'>;

export type FragmentId = Branded<`#${string}`, 'fragment-id'>;

export type AbsoluteUrl = Branded<`${string}://${string}`, 'absolute-url'>;

export type OpaqueUri = Branded<`${string}:${string}`, 'opaque-uri'>;

export type ProtocolRelativeUrl = Branded<
  `${'/' | '\\'}${'/' | '\\'}${string}`,
  'protocol-relative-url'
>;

export type InternalDestination<T extends InternalDestinationKey = InternalDestinationKey> =
  Extract<AbsolutePath | FragmentId | QueryString, Branded<string, T>>;

export type ExternalDestination<T extends ExternalDestinationKey = ExternalDestinationKey> =
  Extract<AbsoluteUrl | OpaqueUri | ProtocolRelativeUrl, Branded<string, T>>;

export type Destination<T extends DestinationKey = DestinationKey> = Extract<
  ExternalDestination | InternalDestination,
  Branded<string, T>
>;

/**
 * Resolves the destination a type stands for, so that a type covering several keys and a type
 * standing for one narrow alike.
 */
export type DestinationOf<TType extends DestinationType = DestinationType> = Destination<
  DestinationKeyOf<TType>
>;

type ValidAbsolutePath<TPath extends string> = TPath extends `//${string}` | `/\\${string}`
  ? never
  : TPath extends `/${string}`
    ? TPath
    : never;

type ValidQueryString<TPath extends string> = TPath extends `?${string}` ? TPath : never;

type ValidFragmentId<TPath extends string> = TPath extends `#${string}` ? TPath : never;

type SchemeInitial =
  | 'a'
  | 'b'
  | 'c'
  | 'd'
  | 'e'
  | 'f'
  | 'g'
  | 'h'
  | 'i'
  | 'j'
  | 'k'
  | 'l'
  | 'm'
  | 'n'
  | 'o'
  | 'p'
  | 'q'
  | 'r'
  | 's'
  | 't'
  | 'u'
  | 'v'
  | 'w'
  | 'x'
  | 'y'
  | 'z';

/**
 * Defines the characters a scheme may begin with, which is the part of the scheme grammar a
 * template literal type can state.
 *
 * A scheme is a letter followed by letters, digits, `+`, `-` and `.`, and only the first of those
 * two clauses is expressible in a template literal type, because checking the rest would mean
 * walking the literal a character at a time, at every call site. So `a_b://example.com` satisfies
 * the validators and is refused by {@link AbsoluteUrlRegex} at runtime, which is why
 * {@link brandDestination} checks both and in that order.
 */
type SchemeLeadingCharacter = SchemeInitial | Uppercase<SchemeInitial>;

type ValidAbsoluteUrl<TPath extends string> = TPath extends `/${string}`
  ? never
  : TPath extends `${SchemeLeadingCharacter}${string}://${string}`
    ? TPath
    : never;

type ValidOpaqueUri<TPath extends string> = TPath extends `${string}://${string}` | `/${string}`
  ? never
  : TPath extends `${SchemeLeadingCharacter}${string}:${string}`
    ? TPath
    : never;

type ValidProtocolRelativeUrl<TPath extends string> = TPath extends `//${string}` ? TPath : never;

type DestinationValidators<TPath extends string> = {
  readonly 'absolute-path': ValidAbsolutePath<TPath>;
  readonly 'absolute-url': ValidAbsoluteUrl<TPath>;
  readonly 'fragment-id': ValidFragmentId<TPath>;
  readonly 'opaque-uri': ValidOpaqueUri<TPath>;
  readonly 'protocol-relative-url': ValidProtocolRelativeUrl<TPath>;
  readonly 'query-string': ValidQueryString<TPath>;
};

/**
 * Narrows a string literal to itself when it satisfies a destination type at authoring time.
 *
 * The check reaches only a literal, because a value the compiler knows as `string` satisfies every
 * key and none. A value read at runtime goes through {@link brandUnknownDestination} instead.
 *
 * The alias intersects `TPath` back in, which is what lets a parameter typed by it infer `TPath`
 * from its argument: the validators mention `TPath` only in conditional-type positions, which the
 * compiler cannot infer from, so the lookup alone would resolve `TPath` to `string` and admit
 * everything. The intersection costs nothing, because a validator yields `TPath` or `never` and
 * both are unchanged by it.
 *
 * @template TPath The literal being checked, rather than a value widened to `string`.
 * @template TType The destination type the literal is checked against.
 *
 * @example
 * const redirectTo = <TPath extends string>(to: ValidDestination<TPath, 'internal'>): Response =>
 *   redirect(to);
 *
 * @example
 * redirectTo('/history/42');
 * // Compiles: an absolute path is one of the keys `'internal'` stands for.
 *
 * @example
 * redirectTo('https://example.com');
 * // Does not compile: no internal key matches, so the parameter resolves to `never`.
 */
export type ValidDestination<
  TPath extends string,
  TType extends DestinationType = DestinationType,
> = DestinationValidators<TPath>[DestinationKeyOf<TType>] & TPath;

/**
 * Defines a destination given by its parts rather than as one string, so a link can change only the
 * query or the fragment of the page it is on and leave the path to the current location.
 *
 * The parts follow a router's location object, which lets an application pass its router's own
 * value without this package importing the router. The parts are plain strings rather than the
 * {@link AbsolutePath}, {@link QueryString} and {@link FragmentId} brands, because a router's value
 * and a search-param serializer's output are plain strings, and requiring a brand would reject both
 * at every call site.
 */
export interface DestinationParts {
  readonly hash?: string;
  readonly pathname?: string;
  readonly search?: string;
}
