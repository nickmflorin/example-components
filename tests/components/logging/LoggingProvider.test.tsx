import type { FC, ReactNode } from 'react';

import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useLogger } from '@/components/logging/hooks/use-logger';
import { LoggingProvider } from '@/components/logging/LoggingProvider';
import type { Logger } from '@/logger';

const createTestLogger = (): Logger => ({
  debug: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
});

const TestWarningProbe: FC = () => {
  useLogger().warn('a report');
  return null;
};

describe('LoggingProvider', () => {
  it('makes its logger the one useLogger returns beneath it', () => {
    const logger = createTestLogger();
    const { result } = renderHook(() => useLogger(), {
      wrapper: ({ children }: { readonly children?: ReactNode }) => (
        <LoggingProvider logger={logger}>{children}</LoggingProvider>
      ),
    });
    expect(result.current).toBe(logger);
  });

  it('keeps the logger it first rendered with when a later render passes another', () => {
    const first = createTestLogger();
    const second = createTestLogger();
    const { rerender } = render(
      <LoggingProvider logger={first}>
        <TestWarningProbe />
      </LoggingProvider>,
    );
    rerender(
      <LoggingProvider logger={second}>
        <TestWarningProbe />
      </LoggingProvider>,
    );
    expect([first.warn, second.warn].map(warn => vi.mocked(warn).mock.calls.length)).toStrictEqual([
      2, 0,
    ]);
  });

  it('renders its children', () => {
    render(
      <LoggingProvider logger={createTestLogger()}>
        <p data-testid='child' />
      </LoggingProvider>,
    );
    expect(screen.getByTestId('child')).toBeDefined();
  });
});
