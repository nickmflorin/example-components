import { describe, expect, it } from 'vitest';

import { InvalidDestinationError } from '../../navigation/errors';
import { assertDestination } from '../../navigation/typeguards';

import {
  NonStringValues,
  RecognizedDestinations,
  SampledSuffixedDestinations,
  SampledUnrecognizedDestinations,
} from './destination-fixtures';

describe('assertDestination', () => {
  it.each(RecognizedDestinations)('accepts %s against its own key', (_label, value, key) => {
    expect(() => assertDestination(value, key)).not.toThrow();
  });

  it.each(RecognizedDestinations)('accepts %s when no type is given', (_label, value) => {
    expect(() => assertDestination(value)).not.toThrow();
  });

  it.each(SampledSuffixedDestinations)('accepts %s against its own key', (_l, value, key) => {
    expect(() => assertDestination(value, key)).not.toThrow();
  });

  it.each(SampledUnrecognizedDestinations)('rejects %s', (_label, value) => {
    expect(() => assertDestination(value)).toThrow(InvalidDestinationError);
  });

  it.each(NonStringValues)('rejects %s, which is not a string', (_label, value) => {
    expect(() => assertDestination(value)).toThrow(InvalidDestinationError);
  });

  it.each(RecognizedDestinations)(
    'rejects %s against a key it does not take',
    (_label, value, key) => {
      const other = key === 'absolute-path' ? 'opaque-uri' : 'absolute-path';
      expect(() => assertDestination(value, other)).toThrow(InvalidDestinationError);
    },
  );

  it('rejects a destination whose key falls outside the type it is checked against', () => {
    expect(() => assertDestination('https://example.com', 'internal')).toThrow(
      InvalidDestinationError,
    );
  });

  it('names the type it checked against in the message', () => {
    expect(() => assertDestination('https://example.com', 'internal')).toThrow(
      "Expected a 'internal' destination, received 'https://example.com'.",
    );
  });

  it('describes the check as covering every key where no type was given', () => {
    expect(() => assertDestination('history')).toThrow(
      "Expected a recognized destination, received 'history'.",
    );
  });
});
