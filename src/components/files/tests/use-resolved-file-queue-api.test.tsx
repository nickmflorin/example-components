import type { FC, ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { FileQueueApi } from '../hooks/file-queue/use-file-queue';

import { FileQueueContext } from '../context';
import { useResolvedFileQueueApi } from '../hooks/use-resolved-file-queue-api';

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

describe('useResolvedFileQueueApi', () => {
  it('takes the queue it was handed', () => {
    expect.assertions(1);
    const passed = stubQueue();
    const { result } = renderHook(() => useResolvedFileQueueApi<string>(passed));
    expect(result.current).toBe(passed);
  });

  it('finds the enclosing provider when nothing was passed', () => {
    expect.assertions(1);
    const { result } = renderHook(() => useResolvedFileQueueApi<string>(), {
      wrapper: TestFileQueueProvider,
    });
    expect(result.current).toBe(ProvidedQueue);
  });

  it('reports a control left with no queue at all, rather than rendering without one', () => {
    expect.assertions(1);
    expect(() => renderHook(() => useResolvedFileQueueApi<string>())).toThrow(
      'A file queue control requires a `queue` prop or a FileQueueProvider',
    );
  });
});
