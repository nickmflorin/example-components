import type { FC } from 'react';
import { useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ErrorBoundaryCore } from '@/components/errors/ErrorBoundaryCore';
import { LoggingProvider } from '@/components/logging/LoggingProvider';
import type { Logger } from '@/logger';
import { FallbackLogger } from '@/logger/fallback-logger';

const BoomError = new Error('boom');

const createTestLogger = (): Logger => ({
  debug: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
});

interface TestThrowerProps {
  readonly isThrowing: boolean;
}

const TestThrower: FC<TestThrowerProps> = ({ isThrowing }) => {
  if (isThrowing) {
    throw BoomError;
  }
  return <p>child</p>;
};

const TestRecoverableBoundary: FC = () => {
  const [isBroken, setIsBroken] = useState(true);
  return (
    <ErrorBoundaryCore
      renderFallback={({ reset }) => (
        <button
          onClick={() => {
            setIsBroken(false);
            reset();
          }}
          type='button'
        >
          retry
        </button>
      )}
    >
      <TestThrower isThrowing={isBroken} />
    </ErrorBoundaryCore>
  );
};

describe('ErrorBoundaryCore', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders its children while none of them throws', () => {
    render(
      <ErrorBoundaryCore renderFallback={() => <p>fallback</p>}>
        <TestThrower isThrowing={false} />
      </ErrorBoundaryCore>,
    );
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('renders the fallback with the error a child threw', () => {
    render(
      <ErrorBoundaryCore renderFallback={({ error }) => <p>{`caught ${String(error)}`}</p>}>
        <TestThrower isThrowing />
      </ErrorBoundaryCore>,
    );
    expect(screen.getByText('caught Error: boom')).toBeInTheDocument();
  });

  it('renders nothing where the fallback returns null', () => {
    render(
      <ErrorBoundaryCore renderFallback={() => null}>
        <TestThrower isThrowing />
      </ErrorBoundaryCore>,
    );
    expect(screen.queryByText('child')).toBeNull();
  });

  it('logs through the logger a provider supplies, naming the boundary', () => {
    const logger = createTestLogger();
    render(
      <LoggingProvider logger={logger}>
        <ErrorBoundaryCore boundaryName='item-pane' renderFallback={() => null}>
          <TestThrower isThrowing />
        </ErrorBoundaryCore>
      </LoggingProvider>,
    );
    expect(logger.error).toHaveBeenCalledWith(
      'An error boundary presented an error.',
      expect.objectContaining({ boundaryName: 'item-pane', error: BoomError }),
    );
  });

  it('calls onError with the error and the report where no provider is rendered', () => {
    vi.spyOn(FallbackLogger, 'error').mockImplementation(() => undefined);
    const onError = vi.fn();
    render(
      <ErrorBoundaryCore boundaryName='item-pane' onError={onError} renderFallback={() => null}>
        <TestThrower isThrowing />
      </ErrorBoundaryCore>,
    );
    expect(onError).toHaveBeenCalledWith(
      BoomError,
      expect.objectContaining({ boundaryName: 'item-pane' }),
    );
  });

  it('calls onError after the logger a provider supplies has logged the error', () => {
    const logger = createTestLogger();
    const onError = vi.fn();
    render(
      <LoggingProvider logger={logger}>
        <ErrorBoundaryCore onError={onError} renderFallback={() => null}>
          <TestThrower isThrowing />
        </ErrorBoundaryCore>
      </LoggingProvider>,
    );
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(vi.mocked(logger.error).mock.invocationCallOrder.at(0)).toBeLessThan(
      onError.mock.invocationCallOrder.at(0) ?? 0,
    );
  });

  it('logs through the fallback logger where neither a provider nor a handler exists', () => {
    const fallbackError = vi.spyOn(FallbackLogger, 'error').mockImplementation(() => undefined);
    render(
      <ErrorBoundaryCore boundaryName='item-pane' renderFallback={() => null}>
        <TestThrower isThrowing />
      </ErrorBoundaryCore>,
    );
    expect(fallbackError).toHaveBeenCalledWith(
      'An error boundary presented an error.',
      expect.objectContaining({ boundaryName: 'item-pane', error: BoomError }),
    );
  });

  it('still renders the fallback and calls onError when the logger throws', () => {
    const fallbackError = vi.spyOn(FallbackLogger, 'error').mockImplementation(() => undefined);
    const logger: Logger = {
      ...createTestLogger(),
      error: vi.fn(() => {
        throw new Error('logger down');
      }),
    };
    const onError = vi.fn();
    render(
      <LoggingProvider logger={logger}>
        <ErrorBoundaryCore onError={onError} renderFallback={() => <p>fallback</p>}>
          <TestThrower isThrowing />
        </ErrorBoundaryCore>
      </LoggingProvider>,
    );
    expect(screen.getByText('fallback')).toBeInTheDocument();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(fallbackError).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ error: BoomError }),
    );
  });

  it('logs once when a reset key changes in the same render that throws', () => {
    const logger = createTestLogger();
    const { rerender } = render(
      <LoggingProvider logger={logger}>
        <ErrorBoundaryCore renderFallback={() => <p>fallback</p>} resetKeys={['first']}>
          <TestThrower isThrowing={false} />
        </ErrorBoundaryCore>
      </LoggingProvider>,
    );
    rerender(
      <LoggingProvider logger={logger}>
        <ErrorBoundaryCore renderFallback={() => <p>fallback</p>} resetKeys={['second']}>
          <TestThrower isThrowing />
        </ErrorBoundaryCore>
      </LoggingProvider>,
    );
    expect(screen.getByText('fallback')).toBeInTheDocument();
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('renders its children again once the fallback resets it', () => {
    render(<TestRecoverableBoundary />);
    fireEvent.click(screen.getByRole('button', { name: 'retry' }));
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('renders its children again once a reset key changes', () => {
    const { rerender } = render(
      <ErrorBoundaryCore renderFallback={() => <p>fallback</p>} resetKeys={['first']}>
        <TestThrower isThrowing />
      </ErrorBoundaryCore>,
    );
    rerender(
      <ErrorBoundaryCore renderFallback={() => <p>fallback</p>} resetKeys={['second']}>
        <TestThrower isThrowing={false} />
      </ErrorBoundaryCore>,
    );
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('keeps the fallback while the reset keys stay the same', () => {
    const { rerender } = render(
      <ErrorBoundaryCore renderFallback={() => <p>fallback</p>} resetKeys={['first']}>
        <TestThrower isThrowing />
      </ErrorBoundaryCore>,
    );
    rerender(
      <ErrorBoundaryCore renderFallback={() => <p>fallback</p>} resetKeys={['first']}>
        <TestThrower isThrowing={false} />
      </ErrorBoundaryCore>,
    );
    expect(screen.getByText('fallback')).toBeInTheDocument();
  });
});
