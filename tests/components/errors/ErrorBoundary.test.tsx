import type { FC } from 'react';
import { useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ErrorBoundary } from '@/components/errors/ErrorBoundary';

const BoomError = new Error('boom detail');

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
    <>
      <button onClick={() => setIsBroken(false)} type='button'>
        repair
      </button>
      <ErrorBoundary description='We could not load this.' retryLabel='Try again' title='Failed'>
        <TestThrower isThrowing={isBroken} />
      </ErrorBoundary>
    </>
  );
};

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders its children while none of them throws', () => {
    render(
      <ErrorBoundary retryLabel='Try again' title='Failed'>
        <TestThrower isThrowing={false} />
      </ErrorBoundary>,
    );
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('renders a message carrying the copy it was given once a child throws', () => {
    render(
      <ErrorBoundary description='We could not load this.' retryLabel='Try again' title='Failed'>
        <TestThrower isThrowing />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('We could not load this.')).toBeInTheDocument();
  });

  it('offers a retry action named by the label it was given', () => {
    render(
      <ErrorBoundary retryLabel='Try again' title='Failed'>
        <TestThrower isThrowing />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('offers no retry action when it is told it is not retryable', () => {
    render(
      <ErrorBoundary isRetryable={false} title='Failed'>
        <TestThrower isThrowing />
      </ErrorBoundary>,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('never prints the error it caught', () => {
    render(
      <ErrorBoundary retryLabel='Try again' title='Failed'>
        <TestThrower isThrowing />
      </ErrorBoundary>,
    );
    expect(screen.queryByText(/boom detail/)).toBeNull();
  });

  it('renders the children again when the retry action is pressed and the cause is gone', () => {
    render(<TestRecoverableBoundary />);
    fireEvent.click(screen.getByRole('button', { name: 'repair' }));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('replaces the message whole with renderFallback', () => {
    render(
      <ErrorBoundary
        renderFallback={() => <p>custom fallback</p>}
        retryLabel='Try again'
        title='Failed'
      >
        <TestThrower isThrowing />
      </ErrorBoundary>,
    );
    expect(screen.getByText('custom fallback')).toBeInTheDocument();
    expect(screen.queryByText('Failed')).toBeNull();
  });

  it('forwards the boundary name to onError', () => {
    const onError = vi.fn();
    render(
      <ErrorBoundary
        boundaryName='item-pane'
        onError={onError}
        retryLabel='Try again'
        title='Failed'
      >
        <TestThrower isThrowing />
      </ErrorBoundary>,
    );
    expect(onError).toHaveBeenCalledWith(
      BoomError,
      expect.objectContaining({ boundaryName: 'item-pane' }),
    );
  });

  it('clears the message when a reset key changes', () => {
    const { rerender } = render(
      <ErrorBoundary resetKeys={['first']} retryLabel='Try again' title='Failed'>
        <TestThrower isThrowing />
      </ErrorBoundary>,
    );
    rerender(
      <ErrorBoundary resetKeys={['second']} retryLabel='Try again' title='Failed'>
        <TestThrower isThrowing={false} />
      </ErrorBoundary>,
    );
    expect(screen.getByText('child')).toBeInTheDocument();
  });
});
