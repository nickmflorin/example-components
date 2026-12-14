import type { FC, ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { FileQueueApi } from '../hooks/file-queue/use-file-queue';

import { FileQueueContext } from '../context';
import { useOptionalFileQueueApi } from '../hooks/use-optional-file-queue-api';

const stubQueue = (): FileQueueApi<string> => ({
  dismiss: vi.fn(),
  enqueue: vi.fn(),
  items: [],
  queued: [],
  retry: vi.fn(),
  saved: [],
});

const ProvidedQueue = stubQueue();

const TestFileQueueProvider: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <FileQueueContext value={ProvidedQueue}>{children}</FileQueueContext>
);

describe('useOptionalFileQueueApi', () => {
  it('answers with nothing where there is neither a queue passed nor one in context', () => {
    expect.assertions(1);
    const { result } = renderHook(() => useOptionalFileQueueApi<string>());
    expect(result.current).toBeNull();
  });

  it('takes the queue it was handed, ahead of any provider', () => {
    expect.assertions(1);
    const passed = stubQueue();
    const { result } = renderHook(() => useOptionalFileQueueApi<string>(passed), {
      wrapper: TestFileQueueProvider,
    });
    expect(result.current).toBe(passed);
  });

  it('finds the enclosing provider when nothing was passed', () => {
    expect.assertions(1);
    const { result } = renderHook(() => useOptionalFileQueueApi<string>(), {
      wrapper: TestFileQueueProvider,
    });
    expect(result.current).toBe(ProvidedQueue);
  });
});
