import { describe, expect, it } from 'vitest';

import { InvalidPageIdError, PagesError } from '../errors';

describe('InvalidPageIdError', () => {
  it('carries the identifier it was constructed with', () => {
    const error = new InvalidPageIdError('roster');
    expect(error).toStrictEqual(
      expect.objectContaining({ id: 'roster', name: 'InvalidPageIdError' }),
    );
  });

  it('is a pages error', () => {
    expect(new InvalidPageIdError('roster')).toBeInstanceOf(PagesError);
  });

  it('names the identifier that matched no page', () => {
    expect(new InvalidPageIdError('roster').message).toBe(
      "The pages configuration declares no page with the identifier 'roster'.",
    );
  });
});
