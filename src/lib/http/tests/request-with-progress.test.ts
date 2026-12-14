import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { RequestWithProgress } from '../request-with-progress';

import { RequestAbortedError, RequestFailedError } from '../errors';
import { requestWithProgress } from '../request-with-progress';

class StubXhr extends EventTarget {
  static readonly instances: StubXhr[] = [];
  abortCount = 0;
  method: null | string = null;
  responseText = '';
  sentBody: FormData | null = null;
  status = 200;
  timeout = 0;
  readonly upload = new EventTarget();
  url: null | string = null;

  constructor() {
    super();
    StubXhr.instances.push(this);
  }

  abort(): void {
    this.abortCount += 1;
  }

  emit(type: string): void {
    this.dispatchEvent(new Event(type));
  }

  emitUploadProgress(init: ProgressEventInit): void {
    this.upload.dispatchEvent(new ProgressEvent('progress', init));
  }

  open(method: string, url: string): void {
    this.method = method;
    this.url = url;
  }

  send(body: FormData): void {
    this.sentBody = body;
  }
}

const UploadBody = new FormData();

const UploadRequest: RequestWithProgress = { body: UploadBody, url: '/files' };

const openedRequest = (): StubXhr => {
  const request = StubXhr.instances.at(-1);
  if (request === undefined) {
    throw new Error('The unit under test opened no request.');
  }
  return request;
};

describe('requestWithProgress', () => {
  beforeEach(() => {
    StubXhr.instances.length = 0;
    vi.stubGlobal('XMLHttpRequest', StubXhr);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('rejects with a dismissal, opening nothing, when the signal is already aborted', async () => {
    expect.hasAssertions();
    const controller = new AbortController();
    controller.abort(new Error('dismissed before it was sent'));
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: controller.signal,
    });
    await expect(sending).rejects.toBeInstanceOf(RequestAbortedError);
    expect(StubXhr.instances).toHaveLength(0);
  });

  it('resolves with the status and body the server answered with', async () => {
    expect.hasAssertions();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: new AbortController().signal,
    });
    const request = openedRequest();
    request.responseText = '{"id":"file-1"}';
    request.status = 201;
    request.emit('load');
    await expect(sending).resolves.toStrictEqual({ body: '{"id":"file-1"}', status: 201 });
  });

  it('sends the body to the url it is given', async () => {
    expect.hasAssertions();
    const body = new FormData();
    body.set('file', new File(['a roadmap'], 'roadmap.pdf'));
    const sending = requestWithProgress(
      { body, url: '/documents' },
      { onProgress: vi.fn(), signal: new AbortController().signal },
    );
    const request = openedRequest();
    request.emit('load');
    await sending;
    expect({ body: request.sentBody, url: request.url }).toStrictEqual({
      body,
      url: '/documents',
    });
  });

  it.each<[string, RequestWithProgress, string]>([
    ['the default POST where the caller names none', { body: UploadBody, url: '/files' }, 'POST'],
    ['the method it is given', { body: UploadBody, method: 'PUT', url: '/files' }, 'PUT'],
  ])('opens the request with %s', async (_label, req, expected) => {
    expect.hasAssertions();
    const sending = requestWithProgress(req, {
      onProgress: vi.fn(),
      signal: new AbortController().signal,
    });
    const request = openedRequest();
    request.emit('load');
    await sending;
    expect(request.method).toBe(expected);
  });

  it.each<[string, ProgressEventInit, number[][]]>([
    [
      'the fraction a computable event carries',
      { lengthComputable: true, loaded: 512, total: 2048 },
      [[0.25]],
    ],
    [
      'nothing for an event carrying no computable length',
      { lengthComputable: false, loaded: 512, total: 2048 },
      [],
    ],
    [
      'nothing for an event whose total is zero',
      { lengthComputable: true, loaded: 0, total: 0 },
      [],
    ],
  ])('reports %s, and the completed transfer after it', async (_label, event, reported) => {
    expect.hasAssertions();
    const onProgress = vi.fn();
    const sending = requestWithProgress(UploadRequest, {
      onProgress,
      signal: new AbortController().signal,
    });
    const request = openedRequest();
    request.emitUploadProgress(event);
    request.emit('load');
    await sending;
    expect(onProgress.mock.calls).toStrictEqual([...reported, [1]]);
  });

  it.each<[string, ProgressEventInit, null | number]>([
    [
      'null where no computable progress was reported',
      { lengthComputable: false, loaded: 1024, total: 2048 },
      null,
    ],
    ['the fraction that had gone', { lengthComputable: true, loaded: 1024, total: 2048 }, 0.5],
  ])('rejects with a failure carrying %s', async (_label, event, progress) => {
    expect.hasAssertions();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: new AbortController().signal,
    });
    const request = openedRequest();
    request.emitUploadProgress(event);
    request.emit('error');
    await expect(sending).rejects.toStrictEqual(
      expect.objectContaining({ name: 'RequestFailedError', progress }),
    );
  });

  it('is a request error when it never reached the server', async () => {
    expect.hasAssertions();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: new AbortController().signal,
    });
    openedRequest().emit('error');
    await expect(sending).rejects.toBeInstanceOf(RequestFailedError);
  });

  it('hands its window to the request, so the browser is what abandons it', async () => {
    expect.hasAssertions();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: new AbortController().signal,
      timeoutMs: 5_000,
    });
    const request = openedRequest();
    request.emit('load');
    await sending;
    expect(request.timeout).toBe(5_000);
  });

  it('leaves the request with no window of its own when it is given none', async () => {
    expect.hasAssertions();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: new AbortController().signal,
    });
    const request = openedRequest();
    request.emit('load');
    await sending;
    expect(request.timeout).toBe(0);
  });

  it('rejects with the window it outlived when the request times out', async () => {
    expect.hasAssertions();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: new AbortController().signal,
      timeoutMs: 5_000,
    });
    openedRequest().emit('timeout');
    await expect(sending).rejects.toStrictEqual(
      expect.objectContaining({ name: 'RequestTimeoutError', timeoutMs: 5_000 }),
    );
  });

  it('abandons an in-flight request, carrying the reason, when the signal is aborted', async () => {
    expect.hasAssertions();
    const reason = new Error('the reader dismissed the upload');
    const controller = new AbortController();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: controller.signal,
    });
    const request = openedRequest();
    controller.abort(reason);
    await expect(sending).rejects.toStrictEqual(
      expect.objectContaining({ cause: reason, name: 'AbortError' }),
    );
    expect(request.abortCount).toBe(1);
  });

  it('stops listening to the signal once the request has ended', async () => {
    expect.hasAssertions();
    const controller = new AbortController();
    const sending = requestWithProgress(UploadRequest, {
      onProgress: vi.fn(),
      signal: controller.signal,
    });
    const request = openedRequest();
    request.emit('load');
    await sending;
    request.emit('loadend');
    controller.abort(new Error('dismissed after it landed'));
    expect(request.abortCount).toBe(0);
  });
});
