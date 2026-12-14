import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ErrorBoundaryMessageSurfaceProps } from '@/components/errors/ErrorBoundaryMessage';
import { ErrorBoundaryMessage } from '@/components/errors/ErrorBoundaryMessage';

const SecretError = new Error('secret stack detail');

type TestErrorBoundaryMessageProps = Partial<
  Pick<
    ErrorBoundaryMessageSurfaceProps,
    'actions' | 'error' | 'isClosable' | 'isRetrying' | 'onRetry'
  >
>;

const TestErrorBoundaryMessage: FC<TestErrorBoundaryMessageProps> = props => (
  <ErrorBoundaryMessage
    description='We could not load this.'
    error={SecretError}
    onRetry={vi.fn()}
    retryLabel='Try again'
    title='Something went wrong'
    {...props}
  />
);

describe('ErrorBoundaryMessage', () => {
  it('renders the title and the description it is given', () => {
    render(<TestErrorBoundaryMessage />);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('We could not load this.')).toBeInTheDocument();
  });

  it('announces itself as an alert', () => {
    render(<TestErrorBoundaryMessage />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('never prints the error it presents', () => {
    render(<TestErrorBoundaryMessage />);
    expect(screen.queryByText(/secret stack detail/)).toBeNull();
  });

  it('invokes onRetry when the retry action is pressed', () => {
    const onRetry = vi.fn();
    render(<TestErrorBoundaryMessage onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('omits the retry action where isRetryable is false', () => {
    render(
      <ErrorBoundaryMessage
        error={SecretError}
        isRetryable={false}
        onRetry={vi.fn()}
        title='Something went wrong'
      />,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders a message carrying only a description', () => {
    render(
      <ErrorBoundaryMessage
        description='We could not load this.'
        error={SecretError}
        isRetryable={false}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText('We could not load this.')).toBeInTheDocument();
  });

  it('holds the retry action aria-disabled and busy, ignoring clicks, while isRetrying', () => {
    const onRetry = vi.fn();
    render(<TestErrorBoundaryMessage isRetrying onRetry={onRetry} />);
    const retry = screen.getByRole('button', { name: 'Try again' });
    fireEvent.click(retry);
    expect(retry).toHaveAttribute('aria-disabled', 'true');
    expect(retry).toHaveAttribute('aria-busy', 'true');
    expect(onRetry).not.toHaveBeenCalled();
  });

  it('keeps the retry action first beside the actions a caller passes', () => {
    render(<TestErrorBoundaryMessage actions={<button type='button'>Export</button>} />);
    expect(screen.getAllByRole('button').map(button => button.textContent)).toStrictEqual([
      'Try again',
      'Export',
    ]);
  });

  it('presents a later error as a new message after the reader closed the first', () => {
    const { rerender } = render(<TestErrorBoundaryMessage isClosable />);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    rerender(<TestErrorBoundaryMessage error={new Error('another')} isClosable />);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });
});
