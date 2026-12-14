import { describe, expect, it } from 'vitest';

import { RequestAbortedError, RequestError } from '../errors';

describe('RequestAbortedError', () => {
  it('reads as a dismissal, under the name the ecosystem checks a dismissal by', () => {
    const reason = new Error('the reader dismissed the upload');
    expect(new RequestAbortedError(reason)).toStrictEqual(
      expect.objectContaining({
        cause: reason,
        message: 'The request was dismissed.',
        name: 'AbortError',
      }),
    );
  });

  it('is a request error, so a caller can catch every rejection the transport makes', () => {
    expect(new RequestAbortedError(undefined)).toBeInstanceOf(RequestError);
  });
});
