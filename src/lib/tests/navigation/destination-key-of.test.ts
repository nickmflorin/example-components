import { describe, expect, it } from 'vitest';

import type { DestinationKey } from '../../navigation/types';

import { AmbiguousDestinationError } from '../../navigation/errors';
import { destinationKeyOf } from '../../navigation/typeguards';
import { DestinationKeyRegexes } from '../../navigation/types';

import {
  DestinationKeys,
  RecognizedDestinations,
  SlashLedSpecialCharacters,
  SlashPrefixedDestinations,
  SuffixedDestinations,
  UnrecognizedDestinations,
} from './destination-fixtures';

type RegexSubstitutions = Partial<Record<DestinationKey, RegExp>>;

const withSubstitutedRegexes = <T>(substitutions: RegexSubstitutions, run: () => T): T => {
  const originals = { ...DestinationKeyRegexes };
  Object.assign(DestinationKeyRegexes, substitutions);
  try {
    return run();
  } finally {
    Object.assign(DestinationKeyRegexes, originals);
  }
};

const thrownBy = (run: () => unknown): unknown => {
  try {
    run();
  } catch (error) {
    return error;
  }
  return null;
};

describe('destinationKeyOf', () => {
  it.each(RecognizedDestinations)('resolves %s to the key it takes', (_label, value, key) => {
    expect(destinationKeyOf(value)).toBe(key);
  });

  it.each(SuffixedDestinations)('resolves %s to the key it took before', (_label, value, key) => {
    expect(destinationKeyOf(value)).toBe(key);
  });

  it.each(SlashPrefixedDestinations)(
    'resolves %s from its first two characters',
    (_l, value, key) => {
      expect(destinationKeyOf(value)).toBe(key);
    },
  );

  it.each(SlashLedSpecialCharacters)(
    'resolves %s from its first two characters',
    (_l, value, key) => {
      expect(destinationKeyOf(value)).toBe(key);
    },
  );

  it.each(UnrecognizedDestinations)('resolves %s to null', (_label, value) => {
    expect(destinationKeyOf(value)).toBeNull();
  });

  it('classifies against every key the module declares', () => {
    expect(Object.keys(DestinationKeyRegexes).sort()).toStrictEqual([...DestinationKeys].sort());
  });

  it('has a fixture taking each key, and none taking a key the module does not declare', () => {
    const covered = [...new Set(RecognizedDestinations.map(([, , key]) => key))].sort();
    expect(covered).toStrictEqual([...DestinationKeys].sort());
  });

  it.each(RecognizedDestinations)('matches %s under exactly one pattern', (_label, value) => {
    const matched = DestinationKeys.filter(key => DestinationKeyRegexes[key].test(value));
    expect(matched).toHaveLength(1);
  });

  it.each<[string, RegexSubstitutions, string, readonly DestinationKey[]]>([
    ['two keys', { 'query-string': /^\// }, '/history', ['absolute-path', 'query-string']],
    [
      'three keys',
      { 'fragment-id': /^\//, 'opaque-uri': /^\// },
      '/history',
      ['absolute-path', 'fragment-id', 'opaque-uri'],
    ],
    [
      'two keys the module declares out of alphabetical order',
      { 'query-string': /^https/ },
      'https://example.com',
      ['query-string', 'absolute-url'],
    ],
  ])(
    'refuses a value taking %s, naming them in the order the module declares',
    (_label, substitutions, value, keys) => {
      const thrown = withSubstitutedRegexes(substitutions, () =>
        thrownBy(() => destinationKeyOf(value)),
      );
      expect(thrown).toBeInstanceOf(AmbiguousDestinationError);
      expect(thrown).toStrictEqual(expect.objectContaining({ keys, value }));
    },
  );

  it('classifies against the original patterns once a substitution has been restored', () => {
    withSubstitutedRegexes({ 'query-string': /^\// }, () => null);
    expect(destinationKeyOf('/history')).toBe('absolute-path');
  });
});
