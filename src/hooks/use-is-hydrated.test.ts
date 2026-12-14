import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useIsHydrated } from './use-is-hydrated';

const Probe = (): string => String(useIsHydrated());

describe('useIsHydrated', () => {
  it('is false on the server, so SSR never reaches a client-only module', () => {
    expect(renderToString(createElement(Probe))).toBe('false');
  });

  it('is true on the client', () => {
    const { result } = renderHook(() => useIsHydrated());

    expect(result.current).toBe(true);
  });

  it('is true on the first render of a component mounted after hydration', () => {
    /* A remount must not fall back to false and flash what the gate hides, so this is not useState
       with a mount effect. */
    const firstValues: boolean[] = [];
    const { unmount } = renderHook(() => {
      const hydrated = useIsHydrated();
      firstValues.push(hydrated);
      return hydrated;
    });
    unmount();
    renderHook(() => {
      const hydrated = useIsHydrated();
      firstValues.push(hydrated);
      return hydrated;
    });

    expect(firstValues.every(Boolean)).toBe(true);
  });
});
