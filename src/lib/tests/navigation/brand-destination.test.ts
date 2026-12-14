import { describe, expect, it } from 'vitest';

import { InvalidDestinationError } from '../../navigation/errors';
import { brandDestination } from '../../navigation/typeguards';

describe('brandDestination', () => {
  it.each<[string, () => string, string]>([
    ['a root path', () => brandDestination('/'), '/'],
    ['a nested path', () => brandDestination('/history/42'), '/history/42'],
    ['a trailing-slash path', () => brandDestination('/history/'), '/history/'],
    ['a path holding a query', () => brandDestination('/history?page=2'), '/history?page=2'],
    ['a path holding a fragment', () => brandDestination('/history#top'), '/history#top'],
    ['a path holding a colon', () => brandDestination('/history:42'), '/history:42'],
    ['a path holding parentheses', () => brandDestination('/history/(draft)'), '/history/(draft)'],
    ['a path holding an em dash', () => brandDestination('/history/a—b'), '/history/a—b'],
    ['a path holding an emoji', () => brandDestination('/history/🙂'), '/history/🙂'],
    ['a path holding a space', () => brandDestination('/history/a b'), '/history/a b'],
    ['a path holding a percent', () => brandDestination('/history/%20'), '/history/%20'],
    ['a path holding a plus', () => brandDestination('/history/a+b'), '/history/a+b'],
    ['a path holding a dollar sign', () => brandDestination('/history/$1'), '/history/$1'],
    ['a path holding an at sign', () => brandDestination('/history/@me'), '/history/@me'],
    ['a path holding a backslash', () => brandDestination('/history/a\\b'), '/history/a\\b'],
    ['a bare query', () => brandDestination('?'), '?'],
    ['a query', () => brandDestination('?page=2'), '?page=2'],
    ['a query holding an ampersand', () => brandDestination('?a=1&b=2'), '?a=1&b=2'],
    ['a query holding a url', () => brandDestination('?next=https://x'), '?next=https://x'],
    ['a bare fragment', () => brandDestination('#'), '#'],
    ['a fragment', () => brandDestination('#transcript'), '#transcript'],
    ['a fragment holding a slash', () => brandDestination('#/history'), '#/history'],
    ['an https url', () => brandDestination('https://example.com'), 'https://example.com'],
    ['a capitalized scheme', () => brandDestination('HTTPS://EXAMPLE.COM'), 'HTTPS://EXAMPLE.COM'],
    ['a mixed-case scheme', () => brandDestination('HtTpS://example.com'), 'HtTpS://example.com'],
    ['a single letter scheme', () => brandDestination('a://b'), 'a://b'],
    ['a scheme holding a plus', () => brandDestination('s3+v4://bucket'), 's3+v4://bucket'],
    ['a scheme holding a hyphen', () => brandDestination('x-y://host'), 'x-y://host'],
    ['a scheme holding a dot', () => brandDestination('x.y://host'), 'x.y://host'],
    ['a url holding credentials', () => brandDestination('https://u:p@x.com'), 'https://u:p@x.com'],
    ['a mail destination', () => brandDestination('mailto:a@example.com'), 'mailto:a@example.com'],
    ['a telephone destination', () => brandDestination('tel:+15551234567'), 'tel:+15551234567'],
    [
      'a script pseudo-scheme',
      () => brandDestination('javascript:alert(1)'),
      'javascript:alert(1)',
    ],
    ['a data uri', () => brandDestination('data:text/plain,hi'), 'data:text/plain,hi'],
    ['a urn', () => brandDestination('urn:isbn:0451450523'), 'urn:isbn:0451450523'],
    ['a protocol-relative url', () => brandDestination('//cdn.example.com'), '//cdn.example.com'],
    ['a bare double slash', () => brandDestination('//'), '//'],
  ])('returns %s unchanged when no type is given', (_label, brand, expected) => {
    expect(brand()).toBe(expected);
  });

  it.each<[string, () => string, string]>([
    ['a path as internal', () => brandDestination('/history/42', 'internal'), '/history/42'],
    ['a query as internal', () => brandDestination('?page=2', 'internal'), '?page=2'],
    ['a fragment as internal', () => brandDestination('#top', 'internal'), '#top'],
    ['a url as external', () => brandDestination('https://x.com', 'external'), 'https://x.com'],
    [
      'a mail uri as external',
      () => brandDestination('mailto:a@x.com', 'external'),
      'mailto:a@x.com',
    ],
    [
      'a protocol-relative url as external',
      () => brandDestination('//cdn.x.com', 'external'),
      '//cdn.x.com',
    ],
    ['a path against its own key', () => brandDestination('/history', 'absolute-path'), '/history'],
    ['a query against its own key', () => brandDestination('?a=1', 'query-string'), '?a=1'],
    ['a fragment against its own key', () => brandDestination('#a', 'fragment-id'), '#a'],
    [
      'a url against its own key',
      () => brandDestination('https://x.com', 'absolute-url'),
      'https://x.com',
    ],
    [
      'an opaque uri against its own key',
      () => brandDestination('mailto:a@x.com', 'opaque-uri'),
      'mailto:a@x.com',
    ],
    [
      'an authority against its own key',
      () => brandDestination('//cdn.x.com', 'protocol-relative-url'),
      '//cdn.x.com',
    ],
  ])('brands %s', (_label, brand, expected) => {
    expect(brand()).toBe(expected);
  });

  it.each<[string, () => string]>([
    ['an underscore in the scheme', () => brandDestination('a_b://example.com', 'absolute-url')],
    ['a space in the scheme', () => brandDestination('a b://example.com', 'absolute-url')],
    ['a percent in the scheme', () => brandDestination('a%b://example.com', 'absolute-url')],
    ['an exclamation in the scheme', () => brandDestination('a!b://example.com', 'absolute-url')],
    ['a tilde in the scheme', () => brandDestination('a~b:value', 'opaque-uri')],
    ['a comma in the scheme', () => brandDestination('a,b:value', 'opaque-uri')],
  ])('throws where %s satisfies the type but not the pattern', (_label, brand) => {
    expect(brand).toThrow(InvalidDestinationError);
  });

  it('reports the type it checked against when it throws', () => {
    expect(() => brandDestination('a_b://example.com', 'absolute-url')).toThrow(
      "Expected a 'absolute-url' destination, received 'a_b://example.com'.",
    );
  });

  it('reports the value it rejected on the error it throws', () => {
    expect(() => brandDestination('a_b://example.com', 'absolute-url')).toThrow(
      InvalidDestinationError,
    );
  });
});
