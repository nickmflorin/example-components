import { extractExhaustiveKeys, pick } from '@example/lib/primitives';
import type { Exact } from '@example/lib/types';

import * as types from '../../types';

/**
 * Defines what the store answers a landed transfer with, beyond what the transfer already carries.
 */
export type CompletedFields<T> = Pick<types.CompletedFile<T>, 'custom' | 'storedId' | 'uploadedAt'>;

const TransferringFileKeys = extractExhaustiveKeys<
  Omit<types.TransferringFile, 'progress' | 'state'>
>()({
  file: true,
  id: true,
  name: true,
  size: true,
});

/**
 * Defines every change one {@link types.QueuedFile<T>} can undergo, each taking the file in a state
 * it leaves from and returning it in the state it moves to.
 */
export const FileTransitions = {
  /**
   * Marks a {@link TransferringFile} as having reached the fraction the {@link FileTransport}
   * reports.
   */
  advance(file: types.TransferringFile, progress: number): types.TransferringFile {
    return { ...file, progress };
  },
  /**
   * Marks a {@link TransferringFile} as the {@link CompletedFile} the store answered with, carrying
   * the id it gave the file and what it made of it. The fields are exactly the
   * {@link CompletedFields}, so a key beyond them fails the call rather than riding onto the file.
   */
  complete<T, Fields extends CompletedFields<T>>(
    file: types.TransferringFile,
    fields: Exact<CompletedFields<T>, Fields>,
  ): types.CompletedFile<T> {
    return { ...pick(file, TransferringFileKeys), ...fields, state: types.FileState.Complete };
  },
  /**
   * Marks a {@link CompletedFile} as the {@link ConfirmedFile} the store's record makes it, or
   * reads a newer record onto a file already confirmed.
   *
   * A field the store adds to its records reaches the confirmed file without a change to this
   * method.
   */
  confirm<T>(
    file: types.CompletedFile<T> | types.ConfirmedFile<T>,
    record: types.SavedFile<T>,
  ): types.ConfirmedFile<T> {
    return { ...record, id: file.id, state: types.FileState.Confirmed, storedId: file.storedId };
  },
  /**
   * Builds the {@link PendingFile} a file the reader chose enters the queue as, under the
   * {@link UnsavedFileId} issued here, which the file keeps for the life of the page.
   */
  enqueue(file: File): types.PendingFile {
    return {
      file,
      id: types.unsavedFileId(),
      name: file.name,
      size: file.size,
      state: types.FileState.Pending,
    };
  },
  /**
   * Marks a {@link TransferringFile} as the {@link FailedFile} the transport refused, keeping the
   * fraction it had reached: emptying the bar would claim the file never started and filling it
   * would claim it finished.
   */
  fail(file: types.TransferringFile, error: string): types.FailedFile {
    return {
      ...pick(file, TransferringFileKeys),
      error,
      progress: file.progress,
      state: types.FileState.Failed,
    };
  },
  /**
   * Marks a {@link TransferringFile} as the {@link UnconfirmedFile} a transport reports when the
   * store took the bytes and its answer could not be read.
   */
  markUnconfirmed(file: types.TransferringFile): types.UnconfirmedFile {
    return { ...pick(file, TransferringFileKeys), state: types.FileState.Unconfirmed };
  },
  /**
   * Marks a {@link PendingFile} or a {@link FailedFile} as a {@link TransferringFile} from the
   * beginning.
   *
   * The fraction resets to zero because the new send starts from nothing, whatever the last one
   * reached; the bar decides for itself whether to draw that.
   */
  start(file: types.FailedFile | types.PendingFile): types.TransferringFile {
    return {
      ...pick(file, TransferringFileKeys),
      progress: 0,
      state: types.FileState.Transferring,
    };
  },
};
