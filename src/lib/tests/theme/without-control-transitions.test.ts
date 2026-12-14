import { afterEach, describe, expect, it, vi } from 'vitest';

import { withoutControlTransitions } from '../../theme/without-control-transitions';

const isSuspended = (): boolean =>
  document.documentElement.hasAttribute('data-suspend-control-transitions');

describe('withoutControlTransitions', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('suspends control transitions while the change runs, and restores them after', () => {
    const change = vi.fn(() => {
      expect(isSuspended()).toBe(true);
    });
    withoutControlTransitions(change);
    expect(change).toHaveBeenCalledTimes(1);
    expect(isSuspended()).toBe(false);
  });

  it('resolves the pending styles before the suspension is lifted', () => {
    const suspendedAtFlush: boolean[] = [];
    vi.spyOn(document.documentElement, 'getBoundingClientRect').mockImplementation(() => {
      suspendedAtFlush.push(isSuspended());
      return new DOMRect();
    });
    withoutControlTransitions(() => {
      document.documentElement.classList.add('dark');
    });
    expect(suspendedAtFlush).toStrictEqual([true]);
    document.documentElement.classList.remove('dark');
  });

  it('restores control transitions when the change throws', () => {
    expect(() =>
      withoutControlTransitions(() => {
        throw new Error('The theme could not be applied.');
      }),
    ).toThrow('The theme could not be applied.');
    expect(isSuspended()).toBe(false);
  });
});
