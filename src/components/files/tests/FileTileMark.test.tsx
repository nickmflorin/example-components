import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { FileText } from 'lucide-react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { FileTileMarkProps } from '../FileTileMark';

import { TooltipProvider } from '../../floating';
import { FileTileMark } from '../FileTileMark';
import * as types from '../types';

const TransferId: types.UnsavedFileId = 'pending-1';

const transferring = {
  file: new File(['a document'], 'roadmap.pdf'),
  id: TransferId,
  name: 'roadmap.pdf',
  size: 2048,
};

const TestFileTileMark: FC<FileTileMarkProps> = props => (
  <TooltipProvider>
    <FileTileMark {...props} />
  </TooltipProvider>
);

const stubMatchMedia = (matches: boolean): void => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      addEventListener: vi.fn(),
      matches,
      removeEventListener: vi.fn(),
    }),
  );
};

describe('FileTileMark', () => {
  beforeEach(() => {
    stubMatchMedia(false);
  });

  it.each<[string, types.FileQueueItem<null>]>([
    ['pending', { ...transferring, state: types.FileState.Pending }],
    ['transferring', { ...transferring, progress: 0.4, state: types.FileState.Transferring }],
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
    [
      'confirmed',
      {
        custom: null,
        id: TransferId,
        name: 'roadmap.pdf',
        size: 2048,
        state: types.FileState.Confirmed,
        storedId: 'doc-1',
        uploadedAt: 1_787_171_183_000,
      },
    ],
    [
      'stored',
      {
        custom: null,
        id: 'doc-1',
        name: 'roadmap.pdf',
        size: 2048,
        state: types.FileState.Saved,
        uploadedAt: 1_787_171_183_000,
      },
    ],
  ])('draws a file that is %s as decoration rather than as a control', (_label, file) => {
    expect.assertions(1);
    render(<TestFileTileMark file={file} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('carries a refusal as a control the reader can reach, named by the message', () => {
    expect.assertions(1);
    render(
      <TestFileTileMark
        file={{
          ...transferring,
          error: 'That file type is not supported.',
          progress: 0.2,
          state: types.FileState.Failed,
        }}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'That file type is not supported.' }),
    ).toBeInTheDocument();
  });

  it('takes the mark it is given without giving up what the mark is for', () => {
    expect.assertions(1);
    render(
      <TestFileTileMark
        file={{
          ...transferring,
          error: 'That file type is not supported.',
          progress: 0.2,
          state: types.FileState.Failed,
        }}
        icon={FileText}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'That file type is not supported.' }),
    ).toBeInTheDocument();
  });

  it('draws an outcome without turning it when the reader asked for less motion', () => {
    expect.assertions(1);
    stubMatchMedia(true);
    render(
      <TestFileTileMark
        file={{
          ...transferring,
          custom: null,
          state: types.FileState.Complete,
          storedId: 'doc-1',
          uploadedAt: 1_787_171_183_000,
        }}
      />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
