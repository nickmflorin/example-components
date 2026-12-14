import { describe, expect, it } from 'vitest';

import { PagesError, UnsubstitutedPlaceholderError } from '../errors';

describe('UnsubstitutedPlaceholderError', () => {
  it('carries the pattern and the half-built path it was constructed with', () => {
    const error = new UnsubstitutedPlaceholderError(
      '/history/:conversationId',
      '/history/:conversationId',
    );
    expect(error).toStrictEqual(
      expect.objectContaining({
        name: 'UnsubstitutedPlaceholderError',
        path: '/history/:conversationId',
        pattern: '/history/:conversationId',
      }),
    );
  });

  it('is a pages error', () => {
    expect(new UnsubstitutedPlaceholderError('/items/:key', '/items/:key')).toBeInstanceOf(
      PagesError,
    );
  });

  it('names both the pattern and what the substitution left behind', () => {
    expect(
      new UnsubstitutedPlaceholderError(
        '/programs/:id/levels/:levelId',
        '/programs/7/levels/:levelId',
      ).message,
    ).toBe(
      "Constructing '/programs/:id/levels/:levelId' left a placeholder unsubstituted, yielding " +
        "'/programs/7/levels/:levelId'.",
    );
  });
});
