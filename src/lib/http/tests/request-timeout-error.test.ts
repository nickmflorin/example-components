import { describe, expect, it } from 'vitest';

import { RequestError, RequestTimeoutError } from '../errors';

describe('RequestTimeoutError', () => {
  it('reads as a request abandoned for outliving the window it names', () => {
    expect(new RequestTimeoutError(5_000)).toStrictEqual(
      expect.objectContaining({
        message: 'The request did not complete within 5000ms.',
        name: 'RequestTimeoutError',
        timeoutMs: 5_000,
      }),
    );
  });

  it('is a request error, so a caller can catch every rejection the transport makes', () => {
    expect(new RequestTimeoutError(5_000)).toBeInstanceOf(RequestError);
  });
});
