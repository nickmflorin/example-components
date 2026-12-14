import type { FC } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

const stubMatchMedia = (matches: boolean) => {
  const mql = {
    addEventListener: vi.fn(),
    matches,
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mql));
  return {
    fire: (next: boolean) =>
      act(() => {
        mql.matches = next;
        for (const [, listener] of mql.addEventListener.mock.calls) {
          (listener as () => void)();
        }
      }),
    mql,
  };
};

const TestPrefersReducedMotion: FC = () => (
  <span>{usePrefersReducedMotion() ? 'reduce' : 'no-preference'}</span>
);

describe('usePrefersReducedMotion', () => {
  it('reflects the media query and reacts to changes', () => {
    expect.assertions(3);
    const { fire } = stubMatchMedia(false);
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);
    fire(true);
    expect(result.current).toBe(true);
    fire(false);
    expect(result.current).toBe(false);
  });

  it('reports true on its first render when reduce is already set', () => {
    expect.assertions(1);
    stubMatchMedia(true);
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(true);
  });

  it('reports false on the server whatever the setting, where there is none to consult', () => {
    expect.assertions(1);
    stubMatchMedia(true);
    expect(renderToStaticMarkup(<TestPrefersReducedMotion />)).toBe('<span>no-preference</span>');
  });

  it('removes the change listener on unmount', () => {
    expect.assertions(1);
    const { mql } = stubMatchMedia(false);
    const { unmount } = renderHook(() => usePrefersReducedMotion());
    unmount();
    expect(mql.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
  });
});
