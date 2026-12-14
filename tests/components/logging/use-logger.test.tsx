import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useLogger } from '@/components/logging/hooks/use-logger';
import { FallbackLogger } from '@/logger/fallback-logger';

describe('useLogger', () => {
  it('returns the console-backed fallback where no provider is rendered', () => {
    const { result } = renderHook(() => useLogger());
    expect(result.current).toBe(FallbackLogger);
  });

  it('returns the same logger on every render', () => {
    const { rerender, result } = renderHook(() => useLogger());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
