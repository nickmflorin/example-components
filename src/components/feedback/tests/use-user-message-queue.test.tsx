import type { FC, ReactNode } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useUserMessageQueue } from '../hooks';
import { UserMessageQueueProvider } from '../queue/UserMessageQueueProvider';

const Wrapper: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <UserMessageQueueProvider fallbackQueue='app'>{children}</UserMessageQueueProvider>
);

describe('useUserMessageQueue', () => {
  it('returns a handle that keeps its identity across renders', () => {
    const { rerender, result } = renderHook(useUserMessageQueue, { wrapper: Wrapper });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it('throws outside every provider', () => {
    expect(() => renderHook(useUserMessageQueue)).toThrow(
      'A user message queue was read outside a UserMessageQueueProvider.',
    );
  });
});
