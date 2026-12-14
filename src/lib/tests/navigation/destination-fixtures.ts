import type { DestinationType } from '../../navigation/types';

export type KeyedCase = [string, string, DestinationType];

export type ValueCase = [string, string];

export type UnknownCase = [string, unknown];

/**
 * Defines every key the module classifies a destination under, restated here so a key added to the
 * module without a fixture row fails the coverage case in `destination-key-of.test.ts` rather than
 * silently going untested.
 */
export const DestinationKeys = [
  'absolute-path',
  'absolute-url',
  'fragment-id',
  'opaque-uri',
  'protocol-relative-url',
  'query-string',
] as const satisfies readonly DestinationType[];

export const InternalKeys = ['absolute-path', 'fragment-id', 'query-string'] as const;

export const ExternalKeys = ['absolute-url', 'opaque-uri', 'protocol-relative-url'] as const;

/**
 * Defines each value the module recognizes, paired with the key it takes.
 *
 * The rows separating a path from an authority matter most: a browser normalizes a backslash to a
 * forward slash while resolving one, so `/\example.com` reads as a local path and navigates
 * off-site.
 */
export const RecognizedDestinations: readonly KeyedCase[] = [
  ['a root path', '/', 'absolute-path'],
  ['a single segment', '/history', 'absolute-path'],
  ['a nested path', '/history/42', 'absolute-path'],
  ['a trailing-slash path', '/history/', 'absolute-path'],
  ['a path carrying a query', '/history?page=2', 'absolute-path'],
  ['a path carrying a fragment', '/history#top', 'absolute-path'],
  ['a path carrying a colon', '/history:42', 'absolute-path'],
  ['a path that looks like a scheme', '/https://example.com', 'absolute-path'],
  ['a dotfile path', '/.well-known/security.txt', 'absolute-path'],
  ['a dot-segment path', '/./history', 'absolute-path'],
  ['a parent-segment path', '/../history', 'absolute-path'],
  ['a percent-encoded path', '/history/%20space', 'absolute-path'],
  ['a path holding a space', '/history/a b', 'absolute-path'],
  ['a path holding parentheses', '/history/(draft)', 'absolute-path'],
  ['a path holding an em dash', '/history/a—b', 'absolute-path'],
  ['a path holding an emoji', '/history/🙂', 'absolute-path'],
  ['a bare question mark', '?', 'query-string'],
  ['a query', '?page=2', 'query-string'],
  ['a query holding a slash', '?next=/history', 'query-string'],
  ['a query holding a url', '?next=https://example.com', 'query-string'],
  ['a query holding an ampersand', '?a=1&b=2', 'query-string'],
  ['a bare hash', '#', 'fragment-id'],
  ['a fragment', '#transcript', 'fragment-id'],
  ['a fragment holding a slash', '#/history', 'fragment-id'],
  ['a fragment holding an exclamation', '#!/history', 'fragment-id'],
  ['an https url', 'https://example.com/logo.svg', 'absolute-url'],
  ['an http url', 'http://example.com', 'absolute-url'],
  ['a url whose scheme is capitalized', 'HTTPS://EXAMPLE.COM', 'absolute-url'],
  ['a url whose scheme is mixed case', 'HtTpS://example.com', 'absolute-url'],
  ['a single letter scheme', 'a://b', 'absolute-url'],
  ['a scheme carrying digits and symbols', 's3+v4-x.y://bucket', 'absolute-url'],
  ['a url with no authority after the slashes', 'https://', 'absolute-url'],
  ['a url holding a backslash', 'https://example.com/a\\b', 'absolute-url'],
  ['a url holding credentials', 'https://user:pass@example.com', 'absolute-url'],
  ['a mail destination', 'mailto:item@example.com', 'opaque-uri'],
  ['a telephone destination', 'tel:+15551234567', 'opaque-uri'],
  ['a script pseudo-scheme', 'javascript:alert(1)', 'opaque-uri'],
  ['a script pseudo-scheme in capitals', 'JAVASCRIPT:alert(1)', 'opaque-uri'],
  ['a data uri', 'data:text/plain,hello', 'opaque-uri'],
  ['a urn', 'urn:isbn:0451450523', 'opaque-uri'],
  ['a scheme followed by one slash', 'https:/example.com', 'opaque-uri'],
  ['a scheme followed by a backslash pair', 'https:\\\\example.com', 'opaque-uri'],
  ['a bare scheme', 'a:', 'opaque-uri'],
  ['a word followed by a colon', 'history:', 'opaque-uri'],
  ['a protocol-relative url', '//cdn.example.com/logo.svg', 'protocol-relative-url'],
  ['a bare double slash', '//', 'protocol-relative-url'],
  ['a slash then a backslash', '/\\evil.example.com', 'protocol-relative-url'],
  ['a backslash then a slash', '\\/evil.example.com', 'protocol-relative-url'],
  ['a doubled backslash', '\\\\evil.example.com', 'protocol-relative-url'],
  ['a triple slash', '///evil.example.com', 'protocol-relative-url'],
];

const UnrecognizedBases: readonly ValueCase[] = [
  ['an empty string', ''],
  ['a bare word', 'history'],
  ['a bare relative path', 'history/42'],
  ['a dot-relative path', './history'],
  ['a parent-relative path', '../history'],
  ['a lone dot', '.'],
  ['a lone backslash', '\\'],
  ['a lone colon', ':'],
  ['a colon with no scheme before it', ':path'],
  ['a scheme starting with a digit', '1https://example.com'],
  ['a scheme starting with a hyphen', '-scheme:value'],
  ['a scheme starting with a dot', '.scheme:value'],
  ['a scheme starting with an underscore', '_scheme:value'],
  ['a query mark inside a word', 'history?page=2'],
  ['a hash inside a word', 'history#top'],
  ['a lone space', ' '],
  ['a lone tab', '\t'],
  ['a lone newline', '\n'],
  ['a percent-encoded slash', '%2Fhistory'],
  ['a percent-encoded scheme separator', 'https%3A%2F%2Fexample.com'],
];

const KeyStartingCharacters = ['/', '\\', '?', '#'] as const;

const startsAKey = (character: string): boolean =>
  KeyStartingCharacters.some(candidate => candidate === character) || /^[a-z]$/i.test(character);

const SpecialCharacters: readonly ValueCase[] = [
  ['a plus sign', '+'],
  ['a minus sign', '-'],
  ['an em dash', '—'],
  ['an en dash', '–'],
  ['an exclamation point', '!'],
  ['a dollar sign', '$'],
  ['a hash', '#'],
  ['an at sign', '@'],
  ['an opening parenthesis', '('],
  ['a closing parenthesis', ')'],
  ['an opening bracket', '['],
  ['a closing bracket', ']'],
  ['an opening brace', '{'],
  ['a closing brace', '}'],
  ['an asterisk', '*'],
  ['an ampersand', '&'],
  ['a caret', '^'],
  ['a percent', '%'],
  ['a tilde', '~'],
  ['a backtick', '`'],
  ['a pipe', '|'],
  ['a semicolon', ';'],
  ['a comma', ','],
  ['a less-than sign', '<'],
  ['a greater-than sign', '>'],
  ['an equals sign', '='],
  ['a double quote', '"'],
  ['a single quote', "'"],
  ['a colon', ':'],
  ['a dot', '.'],
  ['an underscore', '_'],
  ['a digit', '1'],
  ['a space', ' '],
  ['a tab', '\t'],
  ['a newline', '\n'],
  ['a carriage return', '\r'],
  ['a non-breaking space', '\u00a0'],
  ['a zero-width space', '\u200b'],
  ['a right-to-left override', '\u202e'],
  ['an emoji', '🙂'],
  ['a question mark', '?'],
  ['a forward slash', '/'],
  ['a backslash', '\\'],
];

const NeutralizingPrefixes: readonly ValueCase[] = [
  ...SpecialCharacters.filter(([, character]) => !startsAKey(character)),
  ['two dots', '..'],
  ['a dot and a slash', './'],
  ['two dots and a slash', '../'],
  ['a dot and a backslash', '.\\'],
  ['a doubled dollar sign', '$$'],
  ['an em dash pair', '——'],
];

const TrailingNoise: readonly ValueCase[] = [
  ...SpecialCharacters,
  ['a trailing query', '?page=2'],
  ['a trailing fragment', '#top'],
  ['a trailing scheme separator', '://'],
  ['a trailing double slash', '//'],
  ['a trailing backslash pair', '\\\\'],
  ['a trailing dot segment', '/../'],
];

const SuffixStableDestinations: readonly KeyedCase[] = RecognizedDestinations.filter(
  ([, value]) => value.length > 1 && !value.endsWith(':'),
);

/**
 * Defines every suffix-stable value paired with every trailing fragment, which leaves the key
 * unchanged.
 */
export const SuffixedDestinations: readonly KeyedCase[] = SuffixStableDestinations.flatMap(
  ([label, value, key]) =>
    TrailingNoise.map(
      ([noiseLabel, noise]): KeyedCase => [`${label} with ${noiseLabel}`, `${value}${noise}`, key],
    ),
);

const NeutralizedDestinations: readonly ValueCase[] = RecognizedDestinations.flatMap(
  ([label, value]) =>
    NeutralizingPrefixes.flatMap(([prefixLabel, prefix]): ValueCase[] => [
      [`${label} behind ${prefixLabel}`, `${prefix}${value}`],
      [`${label} between ${prefixLabel} and a slash`, `${prefix}${value}/`],
    ]),
);

const NeutralizedBases: readonly ValueCase[] = UnrecognizedBases.flatMap(([label, value]) =>
  NeutralizingPrefixes.map(
    ([prefixLabel, prefix]): ValueCase => [`${label} behind ${prefixLabel}`, `${prefix}${value}`],
  ),
);

export const UnrecognizedDestinations: readonly ValueCase[] = [
  UnrecognizedBases,
  NeutralizedBases,
  NeutralizedDestinations,
].reduce<readonly ValueCase[]>((cases, group) => [...cases, ...group], []);

/**
 * Defines a spread sample of the unrecognized set, for the wrappers whose own behavior is a throw
 * rather than a classification, and which would otherwise re-run the whole matrix a third and
 * fourth time.
 */
export const SampledUnrecognizedDestinations: readonly ValueCase[] =
  UnrecognizedDestinations.filter((_case, index) => index % 23 === 0);

/**
 * Defines a spread sample of the suffixed set, for the same reason as
 * {@link SampledUnrecognizedDestinations}.
 */
export const SampledSuffixedDestinations: readonly KeyedCase[] = SuffixedDestinations.filter(
  (_case, index) => index % 23 === 0,
);

/**
 * Defines every recognized value behind a single leading slash, paired with the key that makes it.
 */
export const SlashPrefixedDestinations: readonly KeyedCase[] = RecognizedDestinations.map(
  ([label, value]): KeyedCase => [
    `${label} behind a slash`,
    `/${value}`,
    value.startsWith('/') || value.startsWith('\\') ? 'protocol-relative-url' : 'absolute-path',
  ],
);

/**
 * Defines every special character placed directly after a leading slash, which opens a path unless
 * the character is itself a slash or a backslash.
 */
export const SlashLedSpecialCharacters: readonly KeyedCase[] = SpecialCharacters.map(
  ([label, character]): KeyedCase => [
    `a slash followed by ${label}`,
    `/${character}history`,
    character === '/' || character === '\\' ? 'protocol-relative-url' : 'absolute-path',
  ],
);

export const NonStringValues: readonly UnknownCase[] = [
  ['null', null],
  ['undefined', undefined],
  ['a number', 42],
  ['zero', 0],
  ['a negative number', -1],
  ['NaN', Number.NaN],
  ['Infinity', Number.POSITIVE_INFINITY],
  ['true', true],
  ['false', false],
  ['an object', {}],
  ['an object carrying a path', { path: '/history' }],
  ['an array', []],
  ['an array holding a path', ['/history']],
  ['a function', Math.max],
  ['a symbol', Symbol('/history')],
  ['a bigint', 10n],
  ['a date', new Date(0)],
  ['a regular expression', /^\/history/],
  ['a map', new Map()],
  ['a set', new Set()],
];
