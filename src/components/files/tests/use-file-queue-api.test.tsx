import type { FC, ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { FileQueueApi } from '../hooks/file-queue/use-file-queue';

import { FileQueueContext } from '../context';
import { useFileQueueApi } from '../hooks/use-file-queue-api';

const ProvidedQueue: FileQueueApi<string> = {
  dismiss: vi.fn(),
  enqueue: vi.fn(),
  items: [],
  queued: [],
  retry: vi.fn(),
  saved: [],
};

const TestFileQueueProvider: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <FileQueueContext value={ProvidedQueue}>{children}</FileQueueContext>
);

describe('useFileQueueApi', () => {
  it('reads the queue the enclosing provider is running', () => {
    expect.assertions(1);
    const { result } = renderHook(() => useFileQueueApi(), {
      wrapper: TestFileQueueProvider,
    });
    expect(result.current).toBe(ProvidedQueue);
  });

  it('reports a consumer rendered outside any provider', () => {
    expect.assertions(1);
    expect(() => renderHook(() => useFileQueueApi())).toThrow(
      'useFileQueueApi requires a FileQueueProvider',
    );
  });
});
