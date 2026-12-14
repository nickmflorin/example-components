import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { FileQueueProps } from '../FileQueue';
import type { FileQueueApi } from '../hooks/file-queue/use-file-queue';

import { TooltipProvider } from '../../floating';
import { FileQueue } from '../FileQueue';
import * as types from '../types';

const TransferId: types.UnsavedFileId = 'pending-1';

const going: types.FileQueueItem<null> = {
  file: new File(['a document'], 'roadmap.pdf'),
  id: TransferId,
  name: 'roadmap.pdf',
  progress: 0.4,
  size: 2048,
  state: types.FileState.Transferring,
};

const refused: types.FileQueueItem<null> = {
  error: 'That file type is not supported.',
  file: new File(['a document'], 'org-chart.key'),
  id: TransferId,
  name: 'org-chart.key',
  progress: 0.2,
  size: 2048,
  state: types.FileState.Failed,
};

const stored: types.FileQueueItem<null> = {
  custom: null,
  id: 'doc-1',
  name: 'notes.md',
  size: 512,
  state: types.FileState.Saved,
  uploadedAt: 1_787_171_183_000,
};

const landed: types.FileQueueItem<null> = {
  ...going,
  custom: null,
  state: types.FileState.Complete,
  storedId: stored.id,
  uploadedAt: 1_787_171_183_000,
};

const confirmed: types.FileQueueItem<null> = {
  custom: null,
  id: TransferId,
  name: stored.name,
  size: stored.size,
  state: types.FileState.Confirmed,
  storedId: stored.id,
  uploadedAt: stored.uploadedAt,
};

const stubQueue = (items: readonly types.FileQueueItem<null>[]): FileQueueApi<null> => ({
  dismiss: vi.fn(),
  enqueue: vi.fn(),
  items,
  queued: [],
  retry: vi.fn(),
  saved: [],
});

const TestFileQueue: FC<FileQueueProps<null>> = props => (
  <TooltipProvider>
    <FileQueue<null> {...props} />
  </TooltipProvider>
);

const stubBrowserApis = (): void => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      addEventListener: vi.fn(),
      matches: false,
      removeEventListener: vi.fn(),
    }),
  );
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(() => ({ disconnect: vi.fn(), observe: vi.fn(), unobserve: vi.fn() })),
  );
};

describe('FileQueue', () => {
  beforeEach(stubBrowserApis);

  it('draws nothing at all when the queue is holding no files', () => {
    expect.assertions(1);
    const { container } = render(<TestFileQueue queue={stubQueue([])} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders every file the queue lists, as a tile each, when told nothing else', () => {
    expect.assertions(3);
    render(<TestFileQueue queue={stubQueue([going, stored])} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('roadmap.pdf')).toBeInTheDocument();
    expect(screen.getByText('notes.md')).toBeInTheDocument();
  });

  it('hands each file to the renderer it was given, rather than drawing a tile', () => {
    expect.assertions(2);
    render(
      <TestFileQueue queue={stubQueue([going, stored])}>
        {file => <li key={file.id}>{`${file.name} is ${file.state}`}</li>}
      </TestFileQueue>,
    );
    expect(screen.getByText('roadmap.pdf is transferring')).toBeInTheDocument();
    expect(screen.getByText('notes.md is saved')).toBeInTheDocument();
  });

  it('keeps one row from the transfer landing to the store confirming it', () => {
    expect.assertions(2);
    const { rerender } = render(<TestFileQueue queue={stubQueue([going])} />);
    const row = screen.getByRole('listitem');
    rerender(<TestFileQueue queue={stubQueue([landed])} />);
    rerender(<TestFileQueue queue={stubQueue([confirmed])} />);
    expect(screen.getByRole('listitem')).toBe(row);
    expect(screen.getByText('notes.md')).toBeInTheDocument();
  });

  it('binds a drawn tile to the queue, so its controls reach the file they name', async () => {
    expect.assertions(2);
    const queue = stubQueue([refused]);
    render(<TestFileQueue labels={{ dismiss: 'Dismiss', retry: 'Retry' }} queue={queue} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(queue.retry).toHaveBeenCalledWith(TransferId);
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(queue.dismiss).toHaveBeenCalledWith(TransferId);
  });
});
