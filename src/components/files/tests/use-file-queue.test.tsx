import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useFileQueue } from '../hooks/file-queue/use-file-queue';
import * as types from '../types';

const FallbackErrorMessage = 'The upload could not be completed.';

const UploadedAt = 1_787_171_183_000;

const bytes = (name: string): File => new File(['a document'], name);

const landed = (storedId: string): types.FileTransferResult<string> => ({
  custom: storedId,
  state: types.FileState.Complete,
  storedId,
  uploadedAt: UploadedAt,
});

const silentError = (): Error => {
  const error = new Error('cleared below');
  error.message = '';
  return error;
};

const storedRecord = (id: string, uploadedAt = UploadedAt): types.SavedFile<string> => ({
  custom: id,
  id,
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Saved,
  uploadedAt,
});

const neverAnswers = (): Promise<types.FileTransferResult<string>> => new Promise(() => undefined);

const listedIds = (items: readonly types.FileQueueItem<string>[]): readonly string[] =>
  items.map(item => item.id);

describe('useFileQueue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('lists the stored files it was given before anything is enqueued', () => {
    expect.assertions(2);
    const { result } = renderHook(() =>
      useFileQueue<string>({
        fallbackErrorMessage: FallbackErrorMessage,
        saved: [storedRecord('doc-1')],
        transport: vi.fn(),
      }),
    );
    expect(result.current.items).toStrictEqual([storedRecord('doc-1')]);
    expect(result.current.queued).toStrictEqual([]);
  });

  it('lists nothing as stored when its consumer supplies none', () => {
    expect.assertions(1);
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport: vi.fn() }),
    );
    expect(result.current.saved).toStrictEqual([]);
  });

  it('ignores an enqueue carrying no files, so nothing is sent', () => {
    expect.assertions(2);
    const transport = vi.fn();
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    act(() => {
      result.current.enqueue([]);
    });
    expect(result.current.queued).toStrictEqual([]);
    expect(transport).not.toHaveBeenCalled();
  });

  it('carries a file to the landed state, keeping the id it was enqueued under', async () => {
    expect.assertions(1);
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    expect(result.current.queued).toStrictEqual([
      expect.objectContaining({
        custom: 'doc-1',
        name: 'roadmap.pdf',
        state: types.FileState.Complete,
        storedId: 'doc-1',
        uploadedAt: UploadedAt,
      }),
    ]);
  });

  it('reports the fraction the transport sends while the file is still going', async () => {
    expect.assertions(1);
    const transport = vi.fn(
      async (_file: File, options: types.FileTransportOptions) =>
        new Promise<types.FileTransferResult<string>>(resolve => {
          options.onProgress(0.4);
          resolve(landed('doc-1'));
        }),
    );
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const [sent] = transport.mock.calls[0];
    expect(sent).toBeInstanceOf(File);
  });

  it('records how far a refused transfer got, rather than emptying its bar', async () => {
    expect.assertions(1);
    const transport = vi.fn(async (_file: File, options: types.FileTransportOptions) => {
      options.onProgress(0.6);
      return { error: 'That file type is not supported.', state: types.FileState.Failed } as const;
    });
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('org-chart.key')]);
    });
    expect(result.current.queued).toStrictEqual([
      expect.objectContaining({
        error: 'That file type is not supported.',
        progress: 0.6,
        state: types.FileState.Failed,
      }),
    ]);
  });

  it('shows a transport that threw as a failure carrying what it threw', async () => {
    expect.assertions(1);
    const transport = vi.fn().mockRejectedValue(new Error('The network dropped.'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    expect(result.current.queued).toStrictEqual([
      expect.objectContaining({ error: 'The network dropped.', state: types.FileState.Failed }),
    ]);
  });

  it.each<[string, unknown]>([
    ['an error carrying no message', silentError()],
    ['a rejection that is not an error at all', 'nothing useful'],
  ])('falls back to the supplied copy for %s', async (_label, thrown) => {
    expect.assertions(1);
    const transport = vi.fn().mockRejectedValue(thrown);
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    expect(result.current.queued).toStrictEqual([
      expect.objectContaining({ error: FallbackErrorMessage, state: types.FileState.Failed }),
    ]);
  });

  it('holds a landed transfer for the settle window before the record may replace it', async () => {
    expect.assertions(1);
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { rerender, result } = renderHook(
      (saved: readonly types.SavedFile<string>[]) =>
        useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, saved, transport }),
      { initialProps: [] as readonly types.SavedFile<string>[] },
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    rerender([storedRecord('doc-1')]);
    expect(result.current.items).toStrictEqual([
      expect.objectContaining({ state: types.FileState.Complete, storedId: 'doc-1' }),
    ]);
  });

  it('confirms a landed transfer from its record after the window, under its own id', async () => {
    expect.hasAssertions();
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { rerender, result } = renderHook(
      (saved: readonly types.SavedFile<string>[]) =>
        useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, saved, transport }),
      { initialProps: [] as readonly types.SavedFile<string>[] },
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const transferId = result.current.queued.at(0)?.id;
    rerender([storedRecord('doc-1')]);
    await act(async () => {
      vi.advanceTimersByTime(2_000);
    });
    expect(transferId).toMatch(/^pending-/);
    expect(result.current.items).toStrictEqual([
      {
        custom: 'doc-1',
        id: transferId,
        name: 'roadmap.pdf',
        size: 2048,
        state: types.FileState.Confirmed,
        storedId: 'doc-1',
        uploadedAt: UploadedAt,
      },
    ]);
  });

  it('keeps a landed transfer as landed while its record has not arrived', async () => {
    expect.assertions(1);
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    await act(async () => {
      vi.advanceTimersByTime(2_000);
    });
    expect(result.current.items).toStrictEqual([
      expect.objectContaining({ state: types.FileState.Complete, storedId: 'doc-1' }),
    ]);
  });

  it('reads a record that changes after confirmation onto the confirmed file', async () => {
    expect.assertions(1);
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { rerender, result } = renderHook(
      (saved: readonly types.SavedFile<string>[]) =>
        useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, saved, transport }),
      { initialProps: [] as readonly types.SavedFile<string>[] },
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    rerender([storedRecord('doc-1')]);
    await act(async () => {
      vi.advanceTimersByTime(2_000);
    });
    rerender([{ ...storedRecord('doc-1'), name: 'roadmap-v2.pdf' }]);
    expect(result.current.items).toStrictEqual([
      expect.objectContaining({ name: 'roadmap-v2.pdf', state: types.FileState.Confirmed }),
    ]);
  });

  it('lets a confirmed transfer go once the store no longer lists its record', async () => {
    expect.assertions(2);
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { rerender, result } = renderHook(
      (saved: readonly types.SavedFile<string>[]) =>
        useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, saved, transport }),
      { initialProps: [] as readonly types.SavedFile<string>[] },
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    rerender([storedRecord('doc-1')]);
    await act(async () => {
      vi.advanceTimersByTime(2_000);
    });
    rerender([]);
    expect(result.current.items).toStrictEqual([]);
    expect(result.current.queued).toStrictEqual([]);
  });

  it('lists the stored files it was given most recent first, whatever order they came in', () => {
    expect.assertions(1);
    const { result } = renderHook(() =>
      useFileQueue<string>({
        fallbackErrorMessage: FallbackErrorMessage,
        saved: [storedRecord('doc-1', UploadedAt), storedRecord('doc-2', UploadedAt + 1)],
        transport: vi.fn(),
      }),
    );
    expect(listedIds(result.current.items)).toStrictEqual(['doc-2', 'doc-1']);
  });

  it('lists an enqueued batch above everything present, the last file dropped on top', () => {
    expect.assertions(1);
    const { result } = renderHook(() =>
      useFileQueue<string>({
        fallbackErrorMessage: FallbackErrorMessage,
        saved: [storedRecord('doc-1')],
        transport: neverAnswers,
      }),
    );
    act(() => {
      result.current.enqueue([bytes('one.pdf'), bytes('two.pdf')]);
    });
    expect(result.current.items.map(item => item.name)).toStrictEqual([
      'two.pdf',
      'one.pdf',
      'roadmap.pdf',
    ]);
  });

  it('leaves a stored file where it entered when its record changes', () => {
    expect.assertions(1);
    const { rerender, result } = renderHook(
      (saved: readonly types.SavedFile<string>[]) =>
        useFileQueue<string>({
          fallbackErrorMessage: FallbackErrorMessage,
          saved,
          transport: vi.fn(),
        }),
      {
        initialProps: [storedRecord('doc-1', UploadedAt), storedRecord('doc-2', UploadedAt + 1)],
      },
    );
    rerender([storedRecord('doc-1', UploadedAt + 2), storedRecord('doc-2', UploadedAt + 1)]);
    expect(listedIds(result.current.items)).toStrictEqual(['doc-2', 'doc-1']);
  });

  it('enters a record that matches no transfer at the very top, above the transfers', async () => {
    expect.assertions(1);
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { rerender, result } = renderHook(
      (saved: readonly types.SavedFile<string>[]) =>
        useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, saved, transport }),
      { initialProps: [storedRecord('doc-0', UploadedAt - 1)] },
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const transferId = result.current.queued.at(0)?.id;
    rerender([
      storedRecord('doc-0', UploadedAt - 1),
      storedRecord('doc-1'),
      storedRecord('doc-9', UploadedAt + 1),
    ]);
    await act(async () => {
      vi.advanceTimersByTime(2_000);
    });
    expect(listedIds(result.current.items)).toStrictEqual(['doc-9', transferId, 'doc-0']);
  });

  it('retires an unconfirmed transfer on the window, with nothing to replace it', async () => {
    expect.assertions(2);
    const transport = vi.fn().mockResolvedValue({ state: types.FileState.Unconfirmed });
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('session-transcript.vtt')]);
    });
    expect(result.current.queued).toStrictEqual([
      expect.objectContaining({ state: types.FileState.Unconfirmed }),
    ]);
    await act(async () => {
      vi.advanceTimersByTime(2_000);
    });
    expect(result.current.queued).toStrictEqual([]);
  });

  it('reports a landing as it happens rather than when the window closes', async () => {
    expect.assertions(1);
    const onComplete = vi.fn();
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, onComplete, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    expect(onComplete).toHaveBeenCalledWith([
      expect.objectContaining({ state: types.FileState.Complete, storedId: 'doc-1' }),
    ]);
  });

  it('gathers a burst into one further report rather than one per file', async () => {
    expect.assertions(3);
    const onComplete = vi.fn();
    const transport = vi
      .fn()
      .mockResolvedValueOnce(landed('doc-1'))
      .mockResolvedValueOnce(landed('doc-2'))
      .mockResolvedValueOnce(landed('doc-3'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, onComplete, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('one.pdf'), bytes('two.pdf'), bytes('three.pdf')]);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(onComplete).toHaveBeenCalledTimes(2);
    expect(onComplete).toHaveBeenLastCalledWith([
      expect.objectContaining({ storedId: 'doc-2' }),
      expect.objectContaining({ storedId: 'doc-3' }),
    ]);
  });

  it('reports nothing a second time when one file landed alone', async () => {
    expect.assertions(1);
    const onComplete = vi.fn();
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, onComplete, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('removes exactly the file it is asked to dismiss', () => {
    expect.assertions(1);
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport: neverAnswers }),
    );
    act(() => {
      result.current.enqueue([bytes('one.pdf'), bytes('two.pdf')]);
    });
    const first = result.current.queued.at(0);
    act(() => {
      result.current.dismiss(first?.id ?? '');
    });
    expect(result.current.queued).toStrictEqual([expect.objectContaining({ name: 'two.pdf' })]);
  });

  it.each<[string, types.FileTransferResult<string>]>([
    ['landed', landed('doc-1')],
    ['unconfirmed', { state: types.FileState.Unconfirmed }],
  ])(
    'refuses to dismiss a file that %s, reporting it and leaving the queue alone',
    async (_label, answer) => {
      expect.hasAssertions();
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const transport = vi.fn().mockResolvedValue(answer);
      const { result } = renderHook(() =>
        useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
      );
      await act(async () => {
        result.current.enqueue([bytes('roadmap.pdf')]);
      });
      const before = result.current.queued;
      act(() => {
        result.current.dismiss(before.at(0)?.id ?? '');
      });
      expect(result.current.queued).toBe(before);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('asked to dismiss'));
    },
  );

  it('refuses to retry a file that is still going, reporting it', () => {
    expect.assertions(2);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const transport = vi.fn(neverAnswers);
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    act(() => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    act(() => {
      result.current.retry(result.current.queued.at(0)?.id ?? '');
    });
    expect(transport).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('asked to retry'));
  });

  it('ignores progress reported for a file that was dismissed mid-flight', async () => {
    expect.assertions(2);
    let report: (progress: number) => void = () => undefined;
    const transport = vi.fn(
      async (_file: File, options: types.FileTransportOptions) =>
        new Promise<types.FileTransferResult<string>>(() => {
          report = options.onProgress;
        }),
    );
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    act(() => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const inFlight = result.current.queued.at(0);
    act(() => {
      result.current.dismiss(inFlight?.id ?? '');
    });
    await act(async () => {
      report(0.6);
    });
    expect(result.current.queued).toStrictEqual([]);
    expect(result.current.items).toStrictEqual([]);
  });

  it('discards the answer to a send whose file was dismissed mid-flight', async () => {
    expect.assertions(1);
    let settle: (result: types.FileTransferResult<string>) => void = () => undefined;
    const transport = vi.fn(
      async () =>
        new Promise<types.FileTransferResult<string>>(resolve => {
          settle = resolve;
        }),
    );
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    act(() => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const [inFlight] = result.current.queued;
    act(() => {
      result.current.dismiss(inFlight.id);
    });
    await act(async () => {
      settle(landed('doc-1'));
    });
    expect(result.current.queued).toStrictEqual([]);
  });

  it('sends a failed file again in place when it is retried', async () => {
    expect.assertions(1);
    const transport = vi
      .fn()
      .mockResolvedValueOnce({ error: 'It did not reach us.', state: types.FileState.Failed })
      .mockResolvedValueOnce(landed('doc-1'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const [failed] = result.current.queued;
    await act(async () => {
      result.current.retry(failed.id);
    });
    expect(result.current.queued).toStrictEqual([
      expect.objectContaining({ state: types.FileState.Complete, storedId: 'doc-1' }),
    ]);
  });

  it('refuses to retry a file it is not holding, reporting it', () => {
    expect.assertions(2);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    act(() => {
      result.current.retry('pending-nothing');
    });
    expect(transport).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('not holding'));
  });

  it('aborts what is still in flight when the consumer unmounts', () => {
    expect.assertions(1);
    const transport = vi.fn(
      async (_file: File, options: types.FileTransportOptions) =>
        new Promise<types.FileTransferResult<string>>(() => {
          options.signal.addEventListener('abort', () => undefined);
        }),
    );
    const { result, unmount } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    act(() => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const [, options] = transport.mock.calls[0];
    unmount();
    expect(options.signal.aborted).toBe(true);
  });

  it('clears the windows it is still counting when the consumer unmounts', async () => {
    expect.assertions(1);
    const onComplete = vi.fn();
    const transport = vi.fn().mockResolvedValue(landed('doc-1'));
    const { result, unmount } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, onComplete, transport }),
    );
    await act(async () => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('discards a rejection from a send whose file was dismissed mid-flight', async () => {
    expect.assertions(1);
    let fail: (reason: unknown) => void = () => undefined;
    const transport = vi.fn(
      async () =>
        new Promise<types.FileTransferResult<string>>((_resolve, reject) => {
          fail = reject;
        }),
    );
    const { result } = renderHook(() =>
      useFileQueue<string>({ fallbackErrorMessage: FallbackErrorMessage, transport }),
    );
    act(() => {
      result.current.enqueue([bytes('roadmap.pdf')]);
    });
    const [inFlight] = result.current.queued;
    act(() => {
      result.current.dismiss(inFlight.id);
    });
    await act(async () => {
      fail(new Error('The network dropped.'));
    });
    expect(result.current.queued).toStrictEqual([]);
  });
});
