import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useFileQueueApi } from '../hooks/use-file-queue-api';
import { FileQueueProvider } from '../providers/FileQueueProvider';
import * as types from '../types';

const stored: types.SavedFile<string> = {
  custom: 'doc-1',
  id: 'doc-1',
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Saved,
  uploadedAt: 1_787_171_183_000,
};

const QueueReport: FC = () => {
  const queue = useFileQueueApi();
  return <p>{`${queue.items.length} file(s)`}</p>;
};

describe('FileQueueProvider', () => {
  it('runs a queue its subtree reads without being handed one', () => {
    expect.assertions(1);
    render(
      <FileQueueProvider<string>
        fallbackErrorMessage='It did not reach us.'
        saved={[stored]}
        transport={vi.fn()}
      >
        <QueueReport />
      </FileQueueProvider>,
    );
    expect(screen.getByText('1 file(s)')).toBeInTheDocument();
  });
});
