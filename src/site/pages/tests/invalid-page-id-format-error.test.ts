import { describe, expect, it } from 'vitest';
import type { NonEmptyArray } from '@example/lib/types';

import { InvalidPageIdFormatError, PagesError } from '../errors';

describe('InvalidPageIdFormatError', () => {
  it('carries the identifiers it was constructed with', () => {
    const error = new InvalidPageIdFormatError(['Items', 'item_detail']);
    expect(error).toStrictEqual(
      expect.objectContaining({
        ids: ['Items', 'item_detail'],
        name: 'InvalidPageIdFormatError',
      }),
    );
  });

  it('is a pages error', () => {
    expect(new InvalidPageIdFormatError(['Items'])).toBeInstanceOf(PagesError);
  });

  it.each<[string, NonEmptyArray<string>, string]>([
    ['one identifier', ['a'], "Detected an invalid page identifier, 'a',"],
    ['two identifiers', ['a', 'b'], "Detected invalid page identifiers, 'a' and 'b',"],
    ['three identifiers', ['a', 'b', 'c'], "Detected invalid page identifiers, 'a', 'b', and 'c',"],
  ])('reads %s back as English prose', (_label, ids, expected) => {
    expect.assertions(1);
    expect(new InvalidPageIdFormatError(ids).message).toContain(expected);
  });

  it('states the shape an identifier is required to take', () => {
    expect(new InvalidPageIdFormatError(['Items']).message).toContain(
      'A page identifier is hyphen-case: lowercase letters and digits, separated by hyphens, ' +
        'opening with a letter.',
    );
  });
});
