import { afterEach, describe, expect, it, vi } from 'vitest';

import type { FileQueueState } from '../hooks/file-queue/file-queue-machine';

import { FileQueueMachine } from '../hooks/file-queue/file-queue-machine';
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

const unconfirmed: types.UnconfirmedFile = { ...transferring, state: types.FileState.Unconfirmed };

const storedRecord = (id: string, uploadedAt = UploadedAt): types.SavedFile<string> => ({
  custom: id,
  id,
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Saved,
  uploadedAt,
});

const confirmed: types.ConfirmedFile<string> = {
  ...storedRecord('doc-1'),
  id: TransferId,
  state: types.FileState.Confirmed,
  storedId: 'doc-1',
};

const holding = (
  queued: readonly types.QueuedFile<string>[],
  held: readonly string[] = [],
): FileQueueState<string> => ({
  entered: queued.map(item => item.id),
  held: new Set(held),
  queued,
});

describe('FileQueueMachine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts by entering the stored files oldest first, so the most recent is drawn on top', () => {
    expect.assertions(1);
    const state = FileQueueMachine.initialize([
      storedRecord('doc-2', UploadedAt + 1),
      storedRecord('doc-1', UploadedAt),
    ]);
    expect(state).toStrictEqual({ entered: ['doc-1', 'doc-2'], held: new Set(), queued: [] });
  });

  it('enqueues a file as pending under an id of its own, entered above everything present', () => {
    expect.assertions(3);
    const { item, state } = FileQueueMachine.enqueue(
      FileQueueMachine.initialize([storedRecord('doc-1')]),
      bytes,
    );
    expect(item.id).toMatch(/^pending-/);
    expect(item).toStrictEqual({ ...transferring, id: item.id, state: types.FileState.Pending });
    expect(state).toStrictEqual({ entered: ['doc-1', item.id], held: new Set(), queued: [item] });
  });

  it.each<[string, types.QueuedFile<string>]>([
    ['pending', pending],
    ['failed', refused],
  ])(
    'starts a %s file transferring from nothing, carrying no trace of what it was',
    (_label, from) => {
      expect.assertions(1);
      const started = FileQueueMachine.start(holding([from]), TransferId);
      expect(started?.item).toStrictEqual({
        ...transferring,
        progress: 0,
        state: types.FileState.Transferring,
      });
    },
  );

  it('advances a transferring file to the fraction reported', () => {
    expect.assertions(1);
    const progressed = FileQueueMachine.advance(holding([underway]), TransferId, 0.9);
    expect(progressed?.item).toStrictEqual({ ...underway, progress: 0.9 });
  });

  it('lands a transferring file with what the store answered, and holds it', () => {
    expect.assertions(1);
    const result = FileQueueMachine.complete(holding([underway]), TransferId, {
      custom: 'doc-1',
      storedId: 'doc-1',
      uploadedAt: UploadedAt,
    });
    expect(result).toStrictEqual({
      item: landed,
      state: { entered: [TransferId], held: new Set([TransferId]), queued: [landed] },
    });
  });

  it('refuses a transferring file with the message, keeping the fraction it had reached', () => {
    expect.assertions(1);
    const result = FileQueueMachine.fail(holding([underway]), TransferId, 'It did not reach us.');
    expect(result?.item).toStrictEqual(refused);
  });

  it('marks a transferring file unconfirmed, and holds it', () => {
    expect.assertions(1);
    const result = FileQueueMachine.markUnconfirmed(holding([underway]), TransferId);
    expect(result).toStrictEqual({
      item: unconfirmed,
      state: { entered: [TransferId], held: new Set([TransferId]), queued: [unconfirmed] },
    });
  });

  it.each<[string, types.FileTransferResult<string>, types.QueuedFile<string>]>([
    [
      'landed',
      {
        custom: 'doc-1',
        state: types.FileState.Complete,
        storedId: 'doc-1',
        uploadedAt: UploadedAt,
      },
      landed,
    ],
    ['refused', { error: 'It did not reach us.', state: types.FileState.Failed }, refused],
    ['unconfirmed', { state: types.FileState.Unconfirmed }, unconfirmed],
  ])('applies an answer that says the transfer %s', (_label, result, expected) => {
    expect.assertions(1);
    const answered = FileQueueMachine.includeResult(holding([underway]), TransferId, result);
    expect(answered?.item).toStrictEqual(expected);
  });

  it.each<[string, (state: FileQueueState<string>) => unknown]>([
    ['start', state => FileQueueMachine.start(state, TransferId)],
    ['advance', state => FileQueueMachine.advance(state, TransferId, 0.9)],
    [
      'land',
      state =>
        FileQueueMachine.complete(state, TransferId, {
          custom: 'doc-1',
          storedId: 'doc-1',
          uploadedAt: UploadedAt,
        }),
    ],
    ['refuse', state => FileQueueMachine.fail(state, TransferId, 'It did not reach us.')],
    ['mark unconfirmed', state => FileQueueMachine.markUnconfirmed(state, TransferId)],
  ])('answers null when asked to %s a file it is not holding', (_label, transition) => {
    expect.assertions(1);
    expect(transition(holding([]))).toBeNull();
  });

  it.each<[string, types.QueuedFile<string>, (state: FileQueueState<string>) => unknown]>([
    ['start a transferring file', underway, state => FileQueueMachine.start(state, TransferId)],
    ['start a landed file', landed, state => FileQueueMachine.start(state, TransferId)],
    ['advance a pending file', pending, state => FileQueueMachine.advance(state, TransferId, 1)],
    ['advance a failed file', refused, state => FileQueueMachine.advance(state, TransferId, 1)],
    [
      'land a landed file',
      landed,
      state =>
        FileQueueMachine.complete(state, TransferId, {
          custom: 'doc-1',
          storedId: 'doc-1',
          uploadedAt: UploadedAt,
        }),
    ],
    ['refuse a confirmed file', confirmed, state => FileQueueMachine.fail(state, TransferId, 'x')],
    [
      'mark a pending file unconfirmed',
      pending,
      state => FileQueueMachine.markUnconfirmed(state, TransferId),
    ],
  ])('reports and answers null when asked to %s', (_label, from, transition) => {
    expect.assertions(2);
    const report = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(transition(holding([from]))).toBeNull();
    expect(report).toHaveBeenCalledTimes(1);
  });

  it('names the file, its state and the states the transition leaves from when it reports', () => {
    expect.assertions(1);
    const report = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    FileQueueMachine.start(holding([underway]), TransferId);
    expect(report).toHaveBeenCalledWith(
      'The file "pending-1" is transferring, and only a file that is failed or pending can take ' +
        'this transition. The file was left as it was.',
    );
  });

  it('releases a held file, and leaves a state with nothing held as it was', () => {
    expect.assertions(2);
    const held = holding([landed], [TransferId]);
    expect(FileQueueMachine.release(held, TransferId).held).toStrictEqual(new Set());
    const notHeld = holding([landed]);
    expect(FileQueueMachine.release(notHeld, TransferId)).toBe(notHeld);
  });

  it('withdraws a file from the queue and its hold, leaving its place entered', () => {
    expect.assertions(2);
    const state = holding([refused, landed], [landed.id]);
    expect(FileQueueMachine.withdraw(state, TransferId)).toStrictEqual({
      entered: [TransferId, TransferId],
      held: new Set(),
      queued: [],
    });
    expect(FileQueueMachine.withdraw(holding([]), TransferId)).toStrictEqual(holding([]));
  });

  it('enters records that have appeared and belong to no transfer, oldest first', () => {
    expect.assertions(1);
    const state = FileQueueMachine.enterArrivals(holding([landed]), [
      storedRecord('doc-9', UploadedAt + 2),
      storedRecord('doc-1'),
      storedRecord('doc-8', UploadedAt + 1),
    ]);
    expect(state.entered).toStrictEqual([TransferId, 'doc-8', 'doc-9']);
  });

  it('places an arrival among the entered records by its upload time, newest drawn first', () => {
    expect.assertions(1);
    const state = FileQueueMachine.enterArrivals(
      { entered: ['doc-2', 'doc-4'], held: new Set(), queued: [] },
      [
        storedRecord('doc-2', UploadedAt + 2),
        storedRecord('doc-4', UploadedAt + 4),
        storedRecord('doc-3', UploadedAt + 3),
        storedRecord('doc-1', UploadedAt + 1),
      ],
    );
    expect(state.entered).toStrictEqual(['doc-1', 'doc-2', 'doc-3', 'doc-4']);
  });

  it.each<[string, types.QueuedFile<string>, number, readonly string[]]>([
    ['below a transfer still on its way', underway, UploadedAt + 9, ['doc-0', 'doc-9', TransferId]],
    [
      'below a transfer that landed after it',
      landed,
      UploadedAt - 1,
      ['doc-0', 'doc-9', TransferId],
    ],
    [
      'above a transfer that landed before it',
      landed,
      UploadedAt + 9,
      ['doc-0', TransferId, 'doc-9'],
    ],
  ])('places an arrival %s', (_label, transfer, arrivedAt, expected) => {
    expect.assertions(1);
    const state = FileQueueMachine.enterArrivals(
      { entered: ['doc-0', TransferId], held: new Set(), queued: [transfer] },
      [storedRecord('doc-0', UploadedAt - 2), storedRecord('doc-9', arrivedAt)],
    );
    expect(state.entered).toStrictEqual(expected);
  });

  it('places an arrival past an entered id nothing stands behind any more', () => {
    expect.assertions(1);
    const state = FileQueueMachine.enterArrivals(
      { entered: ['dismissed', 'doc-2'], held: new Set(), queued: [] },
      [storedRecord('doc-2', UploadedAt + 2), storedRecord('doc-1', UploadedAt + 1)],
    );
    expect(state.entered).toStrictEqual(['dismissed', 'doc-1', 'doc-2']);
  });

  it('leaves the state as it was when every record is already entered or answered for', () => {
    expect.assertions(1);
    const state = holding([landed]);
    expect(FileQueueMachine.enterArrivals(state, [storedRecord('doc-1')])).toBe(state);
  });

  it('confirms a released landed file from its record, under the id it had', () => {
    expect.assertions(1);
    const state = FileQueueMachine.consult(holding([landed]), [storedRecord('doc-1')]);
    expect(state.queued).toStrictEqual([confirmed]);
  });

  it.each<[string, FileQueueState<string>, readonly types.SavedFile<string>[]]>([
    ['its window is still open', holding([landed], [TransferId]), [storedRecord('doc-1')]],
    ['its record has not arrived', holding([landed]), []],
    ['it is already confirmed', holding([confirmed]), [storedRecord('doc-1')]],
    ['it is still transferring', holding([underway]), [storedRecord('doc-1')]],
    ['it is waiting to be sent', holding([pending]), [storedRecord('doc-1')]],
    ['it failed', holding([refused]), [storedRecord('doc-1')]],
    ['it is unconfirmed', holding([unconfirmed]), [storedRecord('doc-1')]],
  ])('leaves a file as it was when %s', (_label, state, saved) => {
    expect.assertions(1);
    expect(FileQueueMachine.consult(state, saved)).toBe(state);
  });

  it('lets a confirmed file go once the store no longer lists its record', () => {
    expect.assertions(1);
    expect(FileQueueMachine.consult(holding([confirmed]), []).queued).toStrictEqual([]);
  });

  it('lists every file newest first, hiding the record a transfer answers for', () => {
    expect.assertions(1);
    const state: FileQueueState<string> = {
      entered: ['doc-0', TransferId, 'doc-9'],
      held: new Set(),
      queued: [confirmed],
    };
    const listed = FileQueueMachine.list(state, [
      storedRecord('doc-0'),
      storedRecord('doc-1'),
      storedRecord('doc-9'),
    ]);
    expect(listed.map(item => item.id)).toStrictEqual(['doc-9', TransferId, 'doc-0']);
  });

  it('lists a confirmed file as the store describes it now', () => {
    expect.assertions(1);
    const listed = FileQueueMachine.list(holding([confirmed]), [
      { ...storedRecord('doc-1'), name: 'roadmap-v2.pdf' },
    ]);
    expect(listed).toStrictEqual([{ ...confirmed, name: 'roadmap-v2.pdf' }]);
  });

  it('skips an entered id no file stands behind any more', () => {
    expect.assertions(1);
    const state: FileQueueState<string> = {
      entered: ['doc-gone', TransferId],
      held: new Set(),
      queued: [underway],
    };
    expect(FileQueueMachine.list(state, [])).toStrictEqual([underway]);
  });
});
