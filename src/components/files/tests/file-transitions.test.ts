import { describe, expect, it } from 'vitest';

import { FileTransitions } from '../hooks/file-queue/file-transitions';
import * as types from '../types';

const UploadedAt = 1_787_171_183_000;

const TransferId: types.UnsavedFileId = 'pending-1';

const bytes = new File(['a document'], 'roadmap.pdf');

const transferring = { file: bytes, id: TransferId, name: 'roadmap.pdf', size: bytes.size };

const pending: types.PendingFile = { ...transferring, state: types.FileState.Pending };

const underway: types.TransferringFile = {
  ...transferring,
  progress: 0.4,
  state: types.FileState.Transferring,
};

const refused: types.FailedFile = {
  ...transferring,
  error: 'It did not reach us.',
  progress: 0.4,
  state: types.FileState.Failed,
};

const landed: types.CompletedFile<string> = {
  ...transferring,
  custom: 'doc-1',
  state: types.FileState.Complete,
  storedId: 'doc-1',
  uploadedAt: UploadedAt,
};

const record: types.SavedFile<string> = {
  custom: 'doc-1',
  id: 'doc-1',
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Saved,
  uploadedAt: UploadedAt,
};

const confirmed: types.ConfirmedFile<string> = {
  ...record,
  id: TransferId,
  state: types.FileState.Confirmed,
  storedId: 'doc-1',
};

describe('FileTransitions', () => {
  it('builds a pending file from the bytes the reader chose, under an id of its own', () => {
    expect.assertions(2);
    const enqueued = FileTransitions.enqueue(bytes);
    expect(enqueued.id).toMatch(/^pending-/);
    expect(enqueued).toStrictEqual({
      ...transferring,
      id: enqueued.id,
      state: types.FileState.Pending,
    });
  });

  it.each<[string, types.FailedFile | types.PendingFile]>([
    ['pending', pending],
    ['failed', refused],
  ])(
    'starts a %s file transferring from nothing, carrying no trace of what it was',
    (_label, from) => {
      expect.assertions(1);
      expect(FileTransitions.start(from)).toStrictEqual({
        ...transferring,
        progress: 0,
        state: types.FileState.Transferring,
      });
    },
  );

  it('advances a transferring file to the fraction reported', () => {
    expect.assertions(1);
    expect(FileTransitions.advance(underway, 0.9)).toStrictEqual({ ...underway, progress: 0.9 });
  });

  it('completes a transferring file with what the store answered', () => {
    expect.assertions(1);
    expect(
      FileTransitions.complete(underway, {
        custom: 'doc-1',
        storedId: 'doc-1',
        uploadedAt: UploadedAt,
      }),
    ).toStrictEqual(landed);
  });

  it('fails a transferring file with the message, keeping the fraction it had reached', () => {
    expect.assertions(1);
    expect(FileTransitions.fail(underway, 'It did not reach us.')).toStrictEqual(refused);
  });

  it('marks a transferring file unconfirmed, carrying nothing of the transfer but the file', () => {
    expect.assertions(1);
    expect(FileTransitions.markUnconfirmed(underway)).toStrictEqual({
      ...transferring,
      state: types.FileState.Unconfirmed,
    });
  });

  it.each<[string, types.CompletedFile<string> | types.ConfirmedFile<string>]>([
    ['landed', landed],
    ['already confirmed', confirmed],
  ])('confirms a %s file from its record, keeping the id it had', (_label, from) => {
    expect.assertions(1);
    expect(FileTransitions.confirm(from, { ...record, name: 'roadmap-v2.pdf' })).toStrictEqual({
      ...confirmed,
      name: 'roadmap-v2.pdf',
    });
  });
});
