import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useAsyncAction } from '../../src/hooks/use-async-action';
import { logger } from '../../src/logger/logger';

describe('useAsyncAction', () => {
  it('is pending while the action runs and idle once it succeeds', async () => {
    expect.hasAssertions();
    let settle: (failure: null | string) => void = () => undefined;
    const promise = new Promise<null | string>(resolve => {
      settle = resolve;
    });
    const { result } = renderHook(() => useAsyncAction(() => promise, { thrownFailure: 'thrown' }));
    let running: Promise<void> | undefined;
    act(() => {
      running = result.current.run();
    });
    expect(result.current).toMatchObject({ failure: null, isPending: true });
    await act(async () => {
      settle(null);
      await running;
    });
    expect(result.current).toMatchObject({ failure: null, isPending: false });
  });

  it('holds the failure the action returns until reset', async () => {
    expect.hasAssertions();
    const { result } = renderHook(() =>
      useAsyncAction(() => Promise.resolve('refused'), { thrownFailure: 'thrown' }),
    );
    await act(() => result.current.run());
    expect(result.current).toMatchObject({ failure: 'refused', isPending: false });
    act(() => result.current.reset());
    expect(result.current).toMatchObject({ failure: null, isPending: false });
  });

  it('logs a thrown error and holds the thrown failure', async () => {
    expect.hasAssertions();
    const rejection = new Error('network down');
    const logError = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    const { result } = renderHook(() =>
      useAsyncAction(() => Promise.reject(rejection), { thrownFailure: 'thrown' }),
    );
    await act(() => result.current.run());
    expect(logError).toHaveBeenCalledWith(expect.any(String), { error: rejection });
    expect(result.current).toMatchObject({ failure: 'thrown', isPending: false });
  });

  it('keeps one run across renders and calls the latest action', async () => {
    expect.hasAssertions();
    const first = vi.fn(() => Promise.resolve<null | string>(null));
    const second = vi.fn(() => Promise.resolve<null | string>('refused'));
    const { rerender, result } = renderHook(
      action => useAsyncAction(action, { thrownFailure: 'thrown' }),
      {
        initialProps: first,
      },
    );
    const { run } = result.current;
    rerender(second);
    expect(result.current.run).toBe(run);
    await act(() => run());
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(result.current.failure).toBe('refused');
  });
});
