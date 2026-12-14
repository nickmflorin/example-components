/**
 * Serves as the base of the rejections {@link requestWithProgress} throws when a request produced
 * no response at all. A request that did produce a response, even a 4xx, resolves with the status
 * and body that arrived.
 */
export abstract class RequestError extends Error {}

/**
 * An extension of {@link RequestError} that is thrown when a request was dismissed through the
 * {@link AbortSignal} it was given.
 *
 * The signal's own `reason` is carried as the cause rather than replacing it, so a caller that
 * aborted with a reason of its own gets that reason back.
 *
 * The error's `name` is the platform's `AbortError` rather than this class's, deliberately: the
 * ecosystem check for a dismissed operation is `error.name === 'AbortError'`, which is what `fetch`
 * and `AbortSignal.throwIfAborted` both satisfy.
 */
export class RequestAbortedError extends RequestError {
  constructor(reason: unknown) {
    super('The request was dismissed.', { cause: reason });
    this.name = 'AbortError';
  }
}

/**
 * An extension of {@link RequestError} that is thrown when a request produced no response at all,
 * such as a dropped connection, a host that refused or would not resolve, or a cross-origin
 * rejection.
 */
export class RequestFailedError extends RequestError {
  /**
   * The fraction of the request body sent when the request failed, between 0 and 1, or null where
   * the browser never reported a computable length for it.
   */
  readonly progress: null | number;

  constructor(progress: null | number) {
    super('The request did not reach the server.');
    this.name = 'RequestFailedError';
    this.progress = progress;
  }
}

/**
 * An extension of {@link RequestError} that is thrown when a request was abandoned for taking
 * longer than the window it was given.
 */
export class RequestTimeoutError extends RequestError {
  readonly timeoutMs: number;

  constructor(timeoutMs: number) {
    super(`The request did not complete within ${timeoutMs}ms.`);
    this.name = 'RequestTimeoutError';
    this.timeoutMs = timeoutMs;
  }
}
