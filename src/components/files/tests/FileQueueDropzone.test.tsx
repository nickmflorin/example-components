import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { FileQueueApi } from '../hooks/file-queue/use-file-queue';

import { FileQueueDropzone } from '../FileQueueDropzone';

const stubQueue = (): FileQueueApi<unknown> => ({
  dismiss: vi.fn(),
  enqueue: vi.fn(),
  items: [],
  queued: [],
  retry: vi.fn(),
  saved: [],
});

describe('FileQueueDropzone', () => {
  it('enqueues onto the queue it was handed when a file is chosen', async () => {
    expect.assertions(1);
    const queue = stubQueue();
    render(<FileQueueDropzone queue={queue}>Bring in a document</FileQueueDropzone>);
    await userEvent.upload(
      screen.getByLabelText('Bring in a document'),
      new File(['a document'], 'roadmap.pdf'),
    );
    expect(queue.enqueue).toHaveBeenCalledWith([expect.any(File)]);
  });
});
