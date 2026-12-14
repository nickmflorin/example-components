import { describe, expect, it } from 'vitest';

import { unsavedFileId } from '../types';

describe('unsavedFileId', () => {
  it("marks the identity as the queue's own rather than the store's", () => {
    expect(unsavedFileId()).toMatch(/^pending-/);
  });

  it('issues an identity nothing else has been given', () => {
    expect(unsavedFileId()).not.toBe(unsavedFileId());
  });
});
