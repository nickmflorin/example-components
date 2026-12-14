import { RequestAbortedError, RequestFailedError, RequestTimeoutError } from './errors';

export interface RequestWithProgress {
  readonly body: FormData;
  /**
   * The HTTP method the request is sent with.
   *
   * @default 'POST'
   */
  readonly method?: 'POST' | 'PUT';
  readonly url: string;
}

export interface RequestWithProgressResponse {
  readonly body: string;
  /**
   * The HTTP status the response arrived with.
   *
   * The status is never zero. An {@link XMLHttpRequest} reports a request that produced no response
   * at all as status zero, and every such request rejects instead, so a status reaching a caller is
   * always one a server actually sent and is always worth interpreting.
   */
  readonly status: number;
}

export interface RequestWithProgressOptions {
  /**
   * A callback invoked on each progress event with the fraction of the request body completed,
   * between 0 and 1.
   */
  readonly onProgress: (progress: number) => void;
  /**
   * The {@link AbortSignal} that aborts the request.
   *
   * Aborting rejects the promise with a {@link RequestAbortedError} carrying the signal's own
   * `reason` as its cause: whatever was handed to `controller.abort(reason)`, and otherwise the
   * platform's `AbortError`. A signal already aborted when the request is made rejects the same
   * way, and nothing is sent.
   */
  readonly signal: AbortSignal;
  /**
   * The number of milliseconds after which the request should be abandoned, rejecting with a
   * {@link RequestTimeoutError}.
   *
   * Undefined leaves the request running until the browser's own limit, which is what
   * {@link XMLHttpRequest} does when its `timeout` is left at zero.
   */
  readonly timeoutMs?: number;
}

/**
 * Sends an {@link XMLHttpRequest} to the provided URL with the provided body, reports progress as
 * it transfers, and resolves to the status and body it came back with,
 * {@link RequestWithProgressResponse}.
 *
 * The caller interprets the response and handles any error beyond the request itself. The promise
 * rejects only when the request is aborted, times out, or fails to reach the server.
 *
 * @see {@link RequestWithProgress}
 * @see {@link RequestWithProgressOptions}
 *
 * @param {RequestWithProgress} req
 *   Details of the request that should be sent, including the URL, method, and body.
 * @param {RequestWithProgressOptions} options
 *   Options for the request, including progress reporting, abort signal, and timeout.
 *
 * @throws {RequestAbortedError} Rejects when the request is aborted through the provided signal.
 * @throws {RequestFailedError} Rejects when the request produced no response at all.
 * @throws {RequestTimeoutError} Rejects when the request outlived the `timeoutMs` it was given.
 */
export const requestWithProgress = (
  req: RequestWithProgress,
  options: RequestWithProgressOptions,
): Promise<RequestWithProgressResponse> =>
  new Promise((resolve, reject) => {
    const abortReason = (): unknown => options.signal.reason;

    if (options.signal.aborted) {
      reject(new RequestAbortedError(abortReason()));
      return;
    }

    const request = new XMLHttpRequest();
    let sentFraction: null | number = null;

    const abortRequest = (): void => {
      request.abort();
      reject(new RequestAbortedError(abortReason()));
    };

    request.open(req.method ?? 'POST', req.url);
    request.upload.addEventListener('progress', event => {
      if (event.lengthComputable && event.total > 0) {
        sentFraction = event.loaded / event.total;
        options.onProgress(sentFraction);
      }
    });
    request.addEventListener('load', () => {
      options.onProgress(1);
      resolve({ body: request.responseText, status: request.status });
    });
    request.addEventListener('error', () => reject(new RequestFailedError(sentFraction)));

    const timeoutMs = options.timeoutMs;
    if (timeoutMs !== undefined) {
      request.timeout = timeoutMs;
      request.addEventListener('timeout', () => reject(new RequestTimeoutError(timeoutMs)));
    }

    const onLoadEnd = () => {
      options.signal.removeEventListener('abort', abortRequest);
    };

    request.addEventListener('loadend', onLoadEnd, {
      once: true,
    });
    options.signal.addEventListener('abort', abortRequest, { once: true });
    request.send(req.body);
  });
