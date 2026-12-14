import { describe, expect, it } from 'vitest';

import { RequestError, RequestFailedError } from '../errors';

describe('RequestFailedError', () => {
  it('reads as a request that produced no response at all', () => {
    expect(new RequestFailedError(0.25)).toStrictEqual(
      expect.objectContaining({
        message: 'The request did not reach the server.',
        name: 'RequestFailedError',
      }),
    );
  });

  it.each<[string, null | number]>([
    ['the fraction of the body that had gone', 0.25],
    ['null where the browser reported no computable length', null],
  ])('carries %s', (_label, progress) => {
    expect(new RequestFailedError(progress).progress).toBe(progress);
  });

  it('is a request error, so a caller can catch every rejection the transport makes', () => {
    expect(new RequestFailedError(null)).toBeInstanceOf(RequestError);
  });
});
