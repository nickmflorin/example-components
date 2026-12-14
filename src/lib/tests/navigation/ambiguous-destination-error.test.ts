import { describe, expect, it } from 'vitest';

import type { DestinationKey } from '../../navigation/types';

import { AmbiguousDestinationError, DestinationError } from '../../navigation/errors';

const MatchedKeys: readonly DestinationKey[] = ['absolute-path', 'query-string'];

describe('AmbiguousDestinationError', () => {
  it('carries the class name, which a stack trace prints in place of Error', () => {
    expect(new AmbiguousDestinationError('/history', MatchedKeys).name).toBe(
      'AmbiguousDestinationError',
    );
  });

  it('is an Error, so a catch narrowing on one still sees it', () => {
    expect(new AmbiguousDestinationError('/history', MatchedKeys)).toBeInstanceOf(Error);
  });

  it('is a DestinationError, so a catch narrowing on the family still sees it', () => {
    expect(new AmbiguousDestinationError('/history', MatchedKeys)).toBeInstanceOf(DestinationError);
  });

  it.each<[string, unknown, readonly DestinationKey[], string]>([
    [
      'a string against two keys',
      '/history',
      MatchedKeys,
      "Expected '/history' to take one destination key, received 'absolute-path', 'query-string'.",
    ],
    [
      'a string against three keys',
      '/history',
      ['absolute-path', 'fragment-id', 'opaque-uri'],
      "Expected '/history' to take one destination key, received 'absolute-path', 'fragment-id', " +
        "'opaque-uri'.",
    ],
    [
      'a single key',
      '/history',
      ['absolute-path'],
      "Expected '/history' to take one destination key, received 'absolute-path'.",
    ],
    [
      'null',
      null,
      MatchedKeys,
      "Expected 'null' to take one destination key, received 'absolute-path', 'query-string'.",
    ],
    [
      'an object',
      {},
      MatchedKeys,
      "Expected '[object Object]' to take one destination key, received 'absolute-path', " +
        "'query-string'.",
    ],
  ])('reports %s in its message', (_label, value, keys, message) => {
    expect(new AmbiguousDestinationError(value, keys).message).toBe(message);
  });

  it('keeps the keys it was constructed with', () => {
    expect(new AmbiguousDestinationError('/history', MatchedKeys).keys).toBe(MatchedKeys);
  });

  it('keeps the rejected value in whatever form it arrived', () => {
    const value = { next: '/history' };
    expect(new AmbiguousDestinationError(value, MatchedKeys).value).toBe(value);
  });

  it('forwards a cause, so the failure beneath it survives the rethrow', () => {
    const cause = new Error('the router refused the destination');
    expect(new AmbiguousDestinationError('/history', MatchedKeys, { cause }).cause).toBe(cause);
  });
});
