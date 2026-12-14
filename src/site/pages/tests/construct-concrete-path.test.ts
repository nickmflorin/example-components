import { describe, expect, it } from 'vitest';

import type { PathParameters } from '../patterns';

import { UnsubstitutedPlaceholderError } from '../errors';
import { constructConcretePath } from '../patterns';

type TranscriptPath = '/history/:conversationId';

type EmptyParametersAreRejected =
  Record<never, string> extends PathParameters<TranscriptPath> ? false : true;

const constructFromWidenedPattern = (pattern: string): string => constructConcretePath(pattern, {});

describe('constructConcretePath', () => {
  it('types a substituted path as the exact literal its arguments produce', () => {
    const path = constructConcretePath('/history/:conversationId', { conversationId: 'a1b2' });
    expect(path satisfies '/history/a1b2').toBe('/history/a1b2');
  });

  it('types a static path as its own literal', () => {
    const path = constructConcretePath('/items', {});
    expect(path satisfies '/items').toBe('/items');
  });

  it('requires a value for every placeholder the path declares', () => {
    const emptyParametersAreRejected: EmptyParametersAreRejected = true;
    expect(emptyParametersAreRejected).toBe(true);
  });

  it.each<[string, string, Record<string, string>, string]>([
    [
      'several placeholders',
      '/programs/:programId/levels/:levelId',
      { levelId: '2', programId: '1' },
      '/programs/1/levels/2',
    ],
    ['a placeholder in the leading segment', '/:locale/items', { locale: 'de' }, '/de/items'],
    [
      'a value carrying surrounding whitespace',
      '/items/:key',
      { key: '  jane-doe  ' },
      '/items/jane-doe',
    ],
    ['no placeholders at all', '/settings/account', {}, '/settings/account'],
    [
      'a value carrying path syntax',
      '/items/:key/sessions/:sessionId',
      { key: 'a?b#c', sessionId: '../../settings/account' },
      '/items/a%3Fb%23c/sessions/..%2F..%2Fsettings%2Faccount',
    ],
  ])('substitutes %s', (_label, pattern, params, expected) => {
    expect.assertions(1);
    expect(constructConcretePath(pattern, params)).toBe(expected);
  });

  it.each<[string, { readonly conversationId: string }]>([
    ['an empty value', { conversationId: '' }],
    ['a value that is entirely whitespace', { conversationId: '   ' }],
  ])('refuses %s rather than building a malformed path', (_label, params) => {
    expect.assertions(1);
    expect(() => constructConcretePath('/history/:conversationId', params)).toThrow(
      UnsubstitutedPlaceholderError,
    );
  });

  it('refuses a placeholder no value was supplied for', () => {
    expect(() => constructFromWidenedPattern('/history/:conversationId')).toThrow(
      UnsubstitutedPlaceholderError,
    );
  });
});
