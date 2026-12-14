import { describe, expect, it } from 'vitest';

import type { FileQueueItem } from '../types';

import { FileState, isStoredFile } from '../types';

const DocumentBytes = new File(['a roadmap'], 'roadmap.pdf');

const FilesByState: Record<FileState, FileQueueItem<unknown>> = {
  [FileState.Complete]: {
    custom: null,
    file: DocumentBytes,
    id: 'pending-1',
    name: 'roadmap.pdf',
    size: 2048,
    state: FileState.Complete,
    storedId: 'doc-1',
    uploadedAt: 1_764_547_200_000,
  },
  [FileState.Confirmed]: {
    custom: null,
    id: 'pending-1',
    name: 'roadmap.pdf',
    size: 2048,
    state: FileState.Confirmed,
    storedId: 'doc-1',
    uploadedAt: 1_764_547_200_000,
  },
  [FileState.Failed]: {
    error: 'The request did not reach the server.',
    file: DocumentBytes,
    id: 'pending-1',
    name: 'roadmap.pdf',
    progress: 0.35,
    size: 2048,
    state: FileState.Failed,
  },
  [FileState.Pending]: {
    file: DocumentBytes,
    id: 'pending-1',
    name: 'roadmap.pdf',
    size: 2048,
    state: FileState.Pending,
  },
  [FileState.Saved]: {
    custom: null,
    id: 'file-1',
    name: 'notes.md',
    size: 512,
    state: FileState.Saved,
    uploadedAt: 1_764_547_200_000,
  },
  [FileState.Transferring]: {
    file: DocumentBytes,
    id: 'pending-1',
    name: 'roadmap.pdf',
    progress: 0.5,
    size: 2048,
    state: FileState.Transferring,
  },
  [FileState.Unconfirmed]: {
    file: DocumentBytes,
    id: 'pending-6',
    name: 'roadmap.pdf',
    size: 2048,
    state: FileState.Unconfirmed,
  },
};

describe('isStoredFile', () => {
  it.each<[FileState, boolean]>([
    [FileState.Complete, true],
    [FileState.Confirmed, true],
    [FileState.Failed, false],
    [FileState.Pending, false],
    [FileState.Saved, true],
    [FileState.Transferring, false],
    [FileState.Unconfirmed, false],
  ])('answers whether a %s file is one the store knows about', (state, expected) => {
    expect(isStoredFile(FilesByState[state])).toBe(expected);
  });
});
