export enum FileState {
  Complete = 'complete',
  /**
   * The state of a transfer that landed in an earlier moment of this same page, and whose record
   * the store has since listed. It is the state a landed transfer rests in for the life of the
   * page: the row keeps the identity it had while transferring and says what the store says.
   */
  Confirmed = 'confirmed',
  Failed = 'failed',
  Pending = 'pending',
  Saved = 'saved',
  Transferring = 'transferring',
  Unconfirmed = 'unconfirmed',
}

export type FileTransferState = Exclude<FileState, FileState.Confirmed | FileState.Saved>;

/**
 * Defines the states in which a file exists in the store, and so has everything the store knows
 * about it.
 */
export type StoredFileState = Extract<
  FileState,
  FileState.Complete | FileState.Confirmed | FileState.Saved
>;

/**
 * Defines the id the queue gives a file the store has never seen.
 *
 * The prefix marks the identity as the queue's own rather than the store's. It is issued when the
 * file is enqueued and does not change as the file transfers, fails or lands.
 */
export type UnsavedFileId = `pending-${string}`;

interface FileBase {
  readonly id: string;
  /**
   * The filename, which every state shows as the file's title.
   */
  readonly name: string;
  /**
   * The file's size in bytes.
   */
  readonly size: number;
}

interface TransferredFileBase extends FileBase {
  /**
   * The bytes the browser is sending.
   *
   * A transfer has the bytes because the reader chose the file in this session; a file that arrived
   * from the store does not.
   */
  readonly file: File;
  readonly id: UnsavedFileId;
}

interface StoredFileBase<T> extends FileBase {
  /**
   * Whatever the consumer knows about the file that the kit does not, and never reads.
   *
   * The field is the one part of the model that degrades to `unknown` where the type cannot be
   * carried, such as through a context, which resolves once and holds no per-provider type
   * argument. Everything a tile renders is on the model itself, so what a list draws never depends
   * on this being narrowed.
   */
  readonly custom: T;
  /**
   * The instant the file was stored, in milliseconds since the epoch.
   */
  readonly uploadedAt: number;
}

export interface PendingFile extends TransferredFileBase {
  readonly state: FileState.Pending;
}

export interface TransferringFile extends TransferredFileBase {
  /**
   * The share of the file sent so far, as a fraction between 0 and 1.
   */
  readonly progress: number;
  readonly state: FileState.Transferring;
}

export interface FailedFile extends TransferredFileBase {
  /**
   * The message the tile shows in place of the progress bar.
   */
  readonly error: string;
  /**
   * How much of the file had gone when the transfer stopped, as a fraction between 0 and 1.
   *
   * The failure carries it rather than the bar retaining it, so how far a transfer got survives a
   * remount and is a fact about the file instead of state a component happened to be holding.
   */
  readonly progress: number;
  readonly state: FileState.Failed;
}

export interface CompletedFile<T>
  extends Omit<StoredFileBase<T>, keyof FileBase>, TransferredFileBase {
  readonly state: FileState.Complete;
  /**
   * The id the store gave the file.
   *
   * The store's id is what a landed transfer and the stored record replacing it have in common, and
   * it sits on the file rather than inside `custom` so the queue can compare them without reading a
   * type it holds opaquely.
   */
  readonly storedId: string;
}

/**
 * Defines a file whose bytes reached the store, and which nothing describes.
 *
 * An unconfirmed file is the outcome of a transport that knows the send succeeded and cannot read
 * back the record, such as an api whose response shape has drifted from the schema the client
 * parses it with. Reporting that as a failure would offer a retry that stores the file a second
 * time, and reporting it as complete would claim an identity there is none of, so it is neither.
 *
 * Nothing here can be matched against the store, so the queue retires one on the settle window and
 * the consumer's next read is what puts the real record on the page.
 */
export interface UnconfirmedFile extends TransferredFileBase {
  readonly state: FileState.Unconfirmed;
}

/**
 * Defines a landed transfer whose record the store has since listed.
 *
 * A confirmed file keeps the id the queue issued the transfer, so the row that was transferring is
 * the row that is stored, and takes everything else from the store's record, so it says what the
 * store says. The bytes the transfer sent are not carried: nothing reads them off a stored row.
 */
export interface ConfirmedFile<T> extends StoredFileBase<T> {
  readonly id: UnsavedFileId;
  readonly state: FileState.Confirmed;
  /**
   * The id the store knows the file by, which is what its record is matched on.
   */
  readonly storedId: string;
}

export interface SavedFile<T> extends StoredFileBase<T> {
  /**
   * The id the store knows the file by, which is what a landed transfer's `storedId` is matched
   * against. A consumer building one of these from a stored record uses that record's own id rather
   * than inventing a key, or the queue cannot recognize the two as one file.
   */
  readonly id: string;
  readonly state: FileState.Saved;
}

/**
 * Defines a file the queue is transferring, in whichever state that transfer has reached.
 *
 * A transfer that landed stays one, as the confirmed file it becomes.
 */
export type QueuedFile<T, S extends FileState = FileState> = Extract<
  | CompletedFile<T>
  | ConfirmedFile<T>
  | FailedFile
  | PendingFile
  | TransferringFile
  | UnconfirmedFile,
  { state: S }
>;

/**
 * Defines a file whose bytes reached the store, however much of the store's answer came back.
 *
 * A settled file is what the queue hands its consumer when it retires a transfer, because both
 * members mean the same thing to the surface reading it: the file is in the store, so read the
 * store.
 */
export type SettledFile<T, S extends FileState = FileState> = Extract<
  CompletedFile<T> | UnconfirmedFile,
  { state: S }
>;

/**
 * Defines a file that exists in the store, whether it landed a moment ago or a year ago.
 *
 * A completed transfer and a stored file differ in nothing a surface reads, which is what lets one
 * list hold both without deciding which it is looking at.
 */
export type StoredFile<T, S extends FileState = FileState> = Extract<
  CompletedFile<T> | ConfirmedFile<T> | SavedFile<T>,
  { state: S }
>;

/**
 * Defines a file the store has listed, whether it was uploaded on this page or before it loaded.
 *
 * A recorded file is what a surface reads when it renders the store's own controls for a file: both
 * members carry the store's listing under `custom`, where a landed transfer carries only what the
 * transport answered with, before the store had listed anything.
 */
export type RecordedFile<T, S extends FileState = FileState> = Extract<
  ConfirmedFile<T> | SavedFile<T>,
  { state: S }
>;

/**
 * Defines one file a queue lists, whether it is going somewhere or already stored.
 *
 * Every member carries what a tile renders (an id, a name and a size) and discriminates on `state`,
 * so one list renders either and a tile pivots at a single path rather than asking which kind of
 * file it was handed.
 */
export type FileQueueItem<T, S extends FileState = FileState> = Extract<
  QueuedFile<T> | SavedFile<T>,
  { state: S }
>;

/**
 * Defines what a transport answers with, in the shape of the state the file has reached.
 *
 * It names the state it is reporting rather than leaving the queue to infer one from which fields
 * are present, so each outcome carries exactly what that state needs and nothing else: a refusal
 * carries its message, a landing carries the store's answer, and the third carries neither.
 *
 * {@link FileState.Unconfirmed} is the outcome a transport reaches for when the send succeeded and
 * the store's answer could not be read. It is deliberately not a landing with the fields missing,
 * because making them optional would put the doubt of that one path into every landed file the
 * consumer ever reads.
 */
export type FileTransferResult<T> =
  | {
      readonly custom: T;
      readonly state: FileState.Complete;
      readonly storedId: string;
      readonly uploadedAt: number;
    }
  | { readonly error: string; readonly state: FileState.Failed }
  | { readonly state: FileState.Unconfirmed };

export interface FileTransportOptions {
  /**
   * A callback invoked with how much of the file has gone, as a fraction between 0 and 1.
   */
  readonly onProgress: (progress: number) => void;
  /**
   * The signal that aborts the send.
   *
   * The queue raises the signal when an in-flight file is dismissed, and the rejection that follows
   * is discarded rather than shown.
   */
  readonly signal: AbortSignal;
}

/**
 * Defines the asynchronous function that sends one file the queue manages and answers with its
 * outcome.
 *
 * It reports a refusal it understood by resolving with one, rather than by throwing: a rejected
 * upload is an outcome the transport has in hand, and routing it through an exception costs the
 * message its type. Throwing stays the channel for what nothing planned for, which the queue still
 * catches.
 */
export type FileTransport<T> = (
  file: File,
  options: FileTransportOptions,
) => Promise<FileTransferResult<T>>;

export const isStoredFile = <T>(item: FileQueueItem<T>): item is StoredFile<T> =>
  item.state === FileState.Complete ||
  item.state === FileState.Confirmed ||
  item.state === FileState.Saved;

export const isRecordedFile = <T>(item: FileQueueItem<T>): item is RecordedFile<T> =>
  item.state === FileState.Confirmed || item.state === FileState.Saved;

export const unsavedFileId = (): UnsavedFileId => `pending-${crypto.randomUUID()}`;
