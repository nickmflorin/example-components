import { describe, expect, it } from 'vitest';
import type { NonEmptyArray } from '@example/lib/types';

import { NonUniquePageConfigurationError, PagesError } from '../errors';

describe('NonUniquePageConfigurationError', () => {
  it('carries the field and the values it was constructed with', () => {
    const error = new NonUniquePageConfigurationError('id', ['items', 'library']);
    expect(error).toStrictEqual(
      expect.objectContaining({
        field: 'id',
        name: 'NonUniquePageConfigurationError',
        values: ['items', 'library'],
      }),
    );
  });

  it('is a pages error', () => {
    expect(new NonUniquePageConfigurationError('path', ['/items'])).toBeInstanceOf(PagesError);
  });

  it.each<[string, NonEmptyArray<string>, string]>([
    ['one value', ['a'], "Detected a duplicate value, 'a', for the field 'id'"],
    ['two values', ['a', 'b'], "Detected duplicate values, 'a' and 'b', for the field 'id'"],
    ['three values', ['a', 'b', 'c'], "Detected duplicate values, 'a', 'b', and 'c', for the"],
  ])('reads %s back as English prose', (_label, values, expected) => {
    expect.assertions(1);
    expect(new NonUniquePageConfigurationError('id', values).message).toContain(expected);
  });

  it('names the field that must be unique', () => {
    expect(new NonUniquePageConfigurationError('path', ['/items']).message).toContain(
      "The field 'path' must be unique across every page.",
    );
  });
});
