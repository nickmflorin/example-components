import type { FC, ReactNode } from 'react';
import { use } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { UserMessageQueueContext } from '../../queue/context';
import { UserMessageQueueProvider } from '../../queue/UserMessageQueueProvider';

const Wrapper: FC<{ readonly children: ReactNode }> = ({ children }) => (
  <UserMessageQueueProvider fallbackQueue='app'>{children}</UserMessageQueueProvider>
);

describe('UserMessageQueueProvider', () => {
  it('publishes one store, falling back to the queue it names, for its whole lifetime', () => {
    const { rerender, result } = renderHook(() => use(UserMessageQueueContext), {
      wrapper: Wrapper,
    });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
    expect(first?.fallbackQueue).toBe('app');
  });
});
