import { describe, expect, it } from 'vitest';

import { parsePathParameterNames } from '../patterns';

describe('parsePathParameterNames', () => {
  it.each<[string, string, string[]]>([
    ['a path declaring none', '/items', []],
    ['a path declaring one', '/items/:key', ['key']],
    ['a path that is nothing but a placeholder', '/:key', ['key']],
    ['a path declaring several', '/programs/:programId/levels/:levelId', ['programId', 'levelId']],
  ])('reads the placeholders of %s in the order they appear', (_label, pattern, expected) => {
    expect.assertions(1);
    expect(parsePathParameterNames(pattern)).toStrictEqual(expected);
  });
});
