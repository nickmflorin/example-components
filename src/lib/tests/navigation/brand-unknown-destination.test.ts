import { describe, expect, it } from 'vitest';

import { InvalidDestinationError } from '../../navigation/errors';
import { brandUnknownDestination } from '../../navigation/typeguards';

import {
  NonStringValues,
  RecognizedDestinations,
  SampledSuffixedDestinations,
  SampledUnrecognizedDestinations,
  SlashPrefixedDestinations,
} from './destination-fixtures';

describe('brandUnknownDestination', () => {
  it.each(RecognizedDestinations)('returns %s unchanged', (_label, value) => {
    expect(brandUnknownDestination(value)).toBe(value);
  });

  it.each(RecognizedDestinations)('brands %s against its own key', (_label, value, key) => {
    expect(brandUnknownDestination(value, key)).toBe(value);
  });

  it.each(SampledSuffixedDestinations)('brands %s against its own key', (_l, value, key) => {
    expect(brandUnknownDestination(value, key)).toBe(value);
  });

  it.each(SlashPrefixedDestinations)('brands %s against its own key', (_l, value, key) => {
    expect(brandUnknownDestination(value, key)).toBe(value);
  });

  it.each(SampledUnrecognizedDestinations)('rejects %s', (_label, value) => {
    expect(() => brandUnknownDestination(value)).toThrow(InvalidDestinationError);
  });

  it.each(NonStringValues)('rejects %s, which is not a string', (_label, value) => {
    expect(() => brandUnknownDestination(value)).toThrow(InvalidDestinationError);
  });

  it('rejects a value whose key falls outside the type it is branded against', () => {
    expect(() => brandUnknownDestination('//cdn.example.com', 'internal')).toThrow(
      InvalidDestinationError,
    );
  });

  it('accepts a literal its compile-time counterpart would have refused', () => {
    expect(brandUnknownDestination('//cdn.example.com', 'external')).toBe('//cdn.example.com');
  });
});
