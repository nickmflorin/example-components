import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useIsMobile } from './use-mobile';

function stubMatchMedia(matches: boolean) {
  let listener: ((e: { matches: boolean }) => void) | null = null;
  const mql = {
    addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => {
      listener = cb;
    },
    matches,
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mql));
  return { fire: (m: boolean) => act(() => listener?.({ matches: m })) };
}

describe('useIsMobile', () => {
  it('reflects the media query and reacts to changes', () => {
    const { fire } = stubMatchMedia(false);
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 375 });
    fire(true);
    expect(result.current).toBe(true);
  });
});
