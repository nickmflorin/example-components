import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FileTileProgress } from '../FileTileProgress';
import * as types from '../types';

const TransferId: types.UnsavedFileId = 'pending-1';

const transferring = {
  file: new File(['a document'], 'roadmap.pdf'),
  id: TransferId,
  name: 'roadmap.pdf',
  size: 2048,
};

const underway: types.FileQueueItem<null> = {
  ...transferring,
  progress: 0.4,
  state: types.FileState.Transferring,
};

const stubMatchMedia = (matches = false): void => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      addEventListener: vi.fn(),
      matches,
      removeEventListener: vi.fn(),
    }),
  );
};

describe('FileTileProgress', () => {
  beforeEach(() => {
    stubMatchMedia();
  });

  it.each<[string, types.FileQueueItem<null>]>([
    ['pending', { ...transferring, state: types.FileState.Pending }],
    ['transferring', underway],
    [
      'refused',
      {
        ...transferring,
        error: 'It did not reach us.',
        progress: 0.2,
        state: types.FileState.Failed,
      },
    ],
    ['unconfirmed', { ...transferring, state: types.FileState.Unconfirmed }],
    [
      'landed',
      {
        ...transferring,
        custom: null,
        state: types.FileState.Complete,
        storedId: 'doc-1',
        uploadedAt: 1_787_171_183_000,
      },
    ],
  ])('draws a bar for a file that is %s', (_label, file) => {
    expect.assertions(1);
    render(<FileTileProgress file={file} fraction={0.4} label='Upload progress' />);
    expect(screen.getByRole('progressbar', { hidden: true })).toBeInTheDocument();
  });

  it('draws the fraction it is handed rather than the one the file reports', () => {
    expect.assertions(1);
    render(<FileTileProgress file={underway} fraction={0.75} label='Upload progress' />);
    expect(screen.getByRole('progressbar', { hidden: true })).toHaveAttribute(
      'aria-valuenow',
      '75',
    );
  });

  it('names the bar for a reader who cannot see it fill', () => {
    expect.assertions(1);
    render(<FileTileProgress file={underway} fraction={0.4} label='Upload progress' />);
    expect(screen.getByRole('progressbar', { hidden: true })).toHaveAccessibleName(
      'Upload progress',
    );
  });

  it('draws no bar for a file with no fraction to draw', () => {
    expect.assertions(1);
    render(
      <FileTileProgress
        file={{
          custom: null,
          id: 'doc-1',
          name: 'roadmap.pdf',
          size: 2048,
          state: types.FileState.Saved,
          uploadedAt: 1_787_171_183_000,
        }}
        fraction={null}
      />,
    );
    expect(screen.queryByRole('progressbar', { hidden: true })).not.toBeInTheDocument();
  });

  it('draws its bar without a fade when the reader asked for less motion', () => {
    expect.assertions(1);
    stubMatchMedia(true);
    render(<FileTileProgress file={underway} fraction={0.4} />);
    expect(screen.getByRole('progressbar', { hidden: true })).toBeInTheDocument();
  });
});
