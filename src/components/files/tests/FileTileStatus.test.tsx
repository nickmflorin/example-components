import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FileTileStatus } from '../FileTileStatus';
import { ProgressExitSeconds, StatusEnterSeconds } from '../tile-motion';
import * as types from '../types';

const TransferId: types.UnsavedFileId = 'pending-1';

const transferring = {
  file: new File(['a document'], 'roadmap.pdf'),
  id: TransferId,
  name: 'roadmap.pdf',
  size: 2048,
};

const stored: types.SavedFile<null> = {
  custom: null,
  id: 'doc-1',
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Saved,
  uploadedAt: 1_787_171_183_000,
};

const confirmed: types.ConfirmedFile<null> = {
  custom: null,
  id: TransferId,
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Confirmed,
  storedId: 'doc-1',
  uploadedAt: 1_787_171_183_000,
};

describe('FileTileStatus', () => {
  it('announces a landing politely, without drawing a line for it', () => {
    expect.assertions(1);
    render(
      <FileTileStatus
        file={{
          ...transferring,
          custom: null,
          state: types.FileState.Complete,
          storedId: 'doc-1',
          uploadedAt: 1_787_171_183_000,
        }}
        labels={{ completed: 'Upload complete' }}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Upload complete');
  });

  it('announces a refusal assertively, carrying what the transport said', () => {
    expect.assertions(1);
    render(
      <FileTileStatus
        file={{
          ...transferring,
          error: 'That file type is not supported.',
          progress: 0.2,
          state: types.FileState.Failed,
        }}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('That file type is not supported.');
  });

  it.each<[string, types.FileQueueItem<null>]>([
    ['pending', { ...transferring, state: types.FileState.Pending }],
    ['transferring', { ...transferring, progress: 0.4, state: types.FileState.Transferring }],
    ['unconfirmed', { ...transferring, state: types.FileState.Unconfirmed }],
  ])('says nothing for a file that is still %s', (_label, file) => {
    expect.assertions(1);
    const { container } = render(<FileTileStatus file={file} />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each<[string, types.FileQueueItem<null>]>([
    ['stored', stored],
    ['confirmed', confirmed],
  ])('renders what its consumer puts under a file that is %s', (_label, file) => {
    expect.assertions(1);
    render(<FileTileStatus file={file}>Scoped to Dr. Breck</FileTileStatus>);
    expect(screen.getByText('Scoped to Dr. Breck')).toBeInTheDocument();
  });

  it('draws nothing under a stored file its consumer said nothing about', () => {
    expect.assertions(1);
    const { container } = render(<FileTileStatus file={stored} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('fades stored content in only under motion-safe, held out until the bar has left', () => {
    expect.assertions(2);
    render(<FileTileStatus file={stored}>Scoped to Dr. Breck</FileTileStatus>);
    expect(screen.getByText('Scoped to Dr. Breck')).toHaveClass(
      'motion-safe:animate-in',
      'motion-safe:fade-in',
      'motion-safe:fill-mode-backwards',
    );
    expect(screen.getByText('Scoped to Dr. Breck')).toHaveStyle({
      animationDelay: `${ProgressExitSeconds}s`,
      animationDuration: `${StatusEnterSeconds}s`,
    });
  });
});
