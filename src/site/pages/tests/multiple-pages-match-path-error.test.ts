import { describe, expect, it } from 'vitest';

import { MultiplePagesMatchPathError, PagesError } from '../errors';

describe('MultiplePagesMatchPathError', () => {
  it('carries the pathname and the identifiers it was constructed with', () => {
    const error = new MultiplePagesMatchPathError('/items', ['items', 'item-roster']);
    expect(error).toStrictEqual(
      expect.objectContaining({
        ids: ['items', 'item-roster'],
        name: 'MultiplePagesMatchPathError',
        pathname: '/items',
      }),
    );
  });

  it('is a pages error', () => {
    expect(new MultiplePagesMatchPathError('/items', ['a', 'b'])).toBeInstanceOf(PagesError);
  });

  it.each<[string, [string, string, ...string[]], string]>([
    ['two pages', ['a', 'b'], "Encountered several pages, 'a' and 'b', matching the pathname"],
    ['three pages', ['a', 'b', 'c'], "Encountered several pages, 'a', 'b', and 'c', matching"],
  ])('reads %s back as English prose', (_label, ids, expected) => {
    expect.assertions(1);
    expect(new MultiplePagesMatchPathError('/items', ids).message).toContain(expected);
  });

  it('says which matcher discipline the configuration broke', () => {
    expect(new MultiplePagesMatchPathError('/items', ['a', 'b']).message).toContain(
      'A pathname resolves to one page, so at least one of their matchers claims a pathname it ' +
        'does not own.',
    );
  });
});
