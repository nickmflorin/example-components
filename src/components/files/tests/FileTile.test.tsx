import type { FC } from 'react';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FileTileProps } from '../FileTile';
import type { FileQueueApi } from '../hooks/file-queue/use-file-queue';

import { TooltipProvider } from '../../floating';
import { FileQueueContext } from '../context';
import { FileTile } from '../FileTile';
import * as types from '../types';

const TransferId: types.UnsavedFileId = 'pending-1';

const transferring = {
  file: new File(['a document'], 'roadmap.pdf'),
  id: TransferId,
  name: 'roadmap.pdf',
  size: 2048,
};

const refused: types.FileQueueItem<null> = {
  ...transferring,
  error: 'That file type is not supported.',
  progress: 0.2,
  state: types.FileState.Failed,
};

const sent: types.FileQueueItem<null> = {
  ...transferring,
  progress: 1,
  state: types.FileState.Transferring,
};

const AdvanceIntervalMs = 90;

const ImmediateEndMs = 150;

const RetryLabels = { dismiss: 'Dismiss', retry: 'Retry' };

const walk = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

const TestFileTile: FC<FileTileProps> = props => (
  <TooltipProvider>
    <ul>
      <FileTile {...props} />
    </ul>
  </TooltipProvider>
);

const stubQueue = (): FileQueueApi<unknown> => ({
  dismiss: vi.fn(),
  enqueue: vi.fn(),
  items: [],
  queued: [],
  retry: vi.fn(),
  saved: [],
});

const TestProvidedFileTile: FC<FileTileProps & { readonly queue: FileQueueApi<unknown> }> = ({
  queue,
  ...props
}) => (
  <TooltipProvider>
    <FileQueueContext value={queue}>
      <ul>
        <FileTile {...props} />
      </ul>
    </FileQueueContext>
  </TooltipProvider>
);

const stubBrowserApis = (prefersReducedMotion = false): void => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      addEventListener: vi.fn(),
      matches: prefersReducedMotion,
      removeEventListener: vi.fn(),
    }),
  );
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(() => ({ disconnect: vi.fn(), observe: vi.fn(), unobserve: vi.fn() })),
  );
};

describe('FileTile', () => {
  beforeEach(() => {
    stubBrowserApis();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('names the file it is drawing, and marks the row with the state it is in', () => {
    expect.assertions(2);
    render(<TestFileTile file={{ ...transferring, state: types.FileState.Pending }} />);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'pending');
    expect(screen.getByText('roadmap.pdf')).toBeInTheDocument();
  });

  it('offers retry and dismiss on a refusal, and neither on a file still going', () => {
    expect.assertions(3);
    const { rerender } = render(
      <TestFileTile file={refused} labels={{ dismiss: 'Dismiss', retry: 'Retry' }} />,
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    rerender(
      <TestFileTile
        file={{ ...transferring, progress: 0.4, state: types.FileState.Transferring }}
        labels={{ dismiss: 'Dismiss', retry: 'Retry' }}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });

  it('marks a file that had already failed as failed from its first frame', () => {
    expect.assertions(2);
    render(<TestFileTile file={refused} labels={RetryLabels} />);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'failed');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('keeps showing the transfer after it fails until the bar arrives, then switches whole', () => {
    expect.assertions(4);
    vi.useFakeTimers();
    const { rerender } = render(<TestFileTile file={sent} labels={RetryLabels} />);
    walk(ImmediateEndMs + AdvanceIntervalMs);
    rerender(<TestFileTile file={{ ...refused, progress: 1 }} labels={RetryLabels} />);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'transferring');
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
    walk(AdvanceIntervalMs * 10);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'failed');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('switches to the outcome at once for a reader who asked for less motion', () => {
    expect.assertions(2);
    stubBrowserApis(true);
    const { rerender } = render(<TestFileTile file={sent} labels={RetryLabels} />);
    rerender(<TestFileTile file={{ ...refused, progress: 1 }} labels={RetryLabels} />);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'failed');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('calls back the handlers it was given when the controls are used', async () => {
    expect.assertions(2);
    const onDismiss = vi.fn();
    const onRetry = vi.fn();
    render(
      <TestFileTile
        file={refused}
        labels={{ dismiss: 'Dismiss', retry: 'Retry' }}
        onDismiss={onDismiss}
        onRetry={onRetry}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders the controls its consumer supplies alongside the ones the state carries', () => {
    expect.assertions(1);
    render(
      <TestFileTile
        actions={[
          <button key='scope' type='button'>
            Scope
          </button>,
        ]}
        file={refused}
        labels={{ dismiss: 'Dismiss', retry: 'Retry' }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Scope' })).toBeInTheDocument();
  });

  it('takes the title and the description it is given over the file own', () => {
    expect.assertions(2);
    render(
      <TestFileTile
        description='Scoped to Dr. Breck'
        file={{ ...transferring, state: types.FileState.Pending }}
        title='A better name'
      />,
    );
    expect(screen.getByText('A better name')).toBeInTheDocument();
    expect(screen.getByText('Scoped to Dr. Breck')).toBeInTheDocument();
  });

  it('reaches the enclosing queue when it was given no handlers of its own', async () => {
    expect.assertions(2);
    const queue = stubQueue();
    render(
      <TestProvidedFileTile
        file={refused}
        labels={{ dismiss: 'Dismiss', retry: 'Retry' }}
        queue={queue}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(queue.retry).toHaveBeenCalledWith(TransferId);
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(queue.dismiss).toHaveBeenCalledWith(TransferId);
  });
});
