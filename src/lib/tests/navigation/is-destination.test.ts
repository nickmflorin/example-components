import { describe, expect, it } from 'vitest';

import { isDestination } from '../../navigation/typeguards';

import {
  DestinationKeys,
  ExternalKeys,
  InternalKeys,
  NonStringValues,
  RecognizedDestinations,
  SampledSuffixedDestinations,
  SlashLedSpecialCharacters,
  SlashPrefixedDestinations,
  SuffixedDestinations,
  UnrecognizedDestinations,
} from './destination-fixtures';

describe('isDestination', () => {
  it.each(RecognizedDestinations)('accepts %s when no type is given', (_label, value) => {
    expect(isDestination(value)).toBe(true);
  });

  it.each(SuffixedDestinations)('accepts %s when no type is given', (_label, value) => {
    expect(isDestination(value)).toBe(true);
  });

  it.each(UnrecognizedDestinations)('rejects %s when no type is given', (_label, value) => {
    expect(isDestination(value)).toBe(false);
  });

  it.each(NonStringValues)('rejects %s, which is not a string', (_label, value) => {
    expect(isDestination(value)).toBe(false);
  });

  it.each(RecognizedDestinations)('accepts %s against its own key', (_label, value, key) => {
    expect(isDestination(value, key)).toBe(true);
  });

  it.each(SampledSuffixedDestinations)('accepts %s against its own key', (_l, value, key) => {
    expect(isDestination(value, key)).toBe(true);
  });

  it.each(SlashPrefixedDestinations)('accepts %s against its own key', (_l, value, key) => {
    expect(isDestination(value, key)).toBe(true);
  });

  it.each(SlashLedSpecialCharacters)('accepts %s against its own key', (_l, value, key) => {
    expect(isDestination(value, key)).toBe(true);
  });

  it.each(RecognizedDestinations)(
    'rejects %s against every key but its own',
    (_label, value, key) => {
      const others = DestinationKeys.filter(candidate => candidate !== key);
      expect(others.filter(candidate => isDestination(value, candidate))).toStrictEqual([]);
    },
  );

  it.each(RecognizedDestinations)(
    'groups %s under internal or external, following the key it takes',
    (_label, value, key) => {
      const isInternalKey = InternalKeys.some(candidate => candidate === key);
      const isExternalKey = ExternalKeys.some(candidate => candidate === key);
      expect(isDestination(value, 'internal')).toBe(isInternalKey);
      expect(isDestination(value, 'external')).toBe(isExternalKey);
    },
  );

  it.each(SampledSuffixedDestinations)(
    'groups %s under internal or external, following the key it takes',
    (_label, value, key) => {
      const isInternalKey = InternalKeys.some(candidate => candidate === key);
      expect(isDestination(value, 'internal')).toBe(isInternalKey);
      expect(isDestination(value, 'external')).toBe(!isInternalKey);
    },
  );

  it.each(UnrecognizedDestinations)(
    'places %s under neither internal nor external',
    (_label, value) => {
      expect([isDestination(value, 'internal'), isDestination(value, 'external')]).toStrictEqual([
        false,
        false,
      ]);
    },
  );

  it('separates a path from an authority a browser would normalize into one', () => {
    expect(isDestination('/history/42', 'internal')).toBe(true);
    expect(isDestination('/\\evil.example.com', 'internal')).toBe(false);
    expect(isDestination('/\\evil.example.com', 'external')).toBe(true);
  });
});
