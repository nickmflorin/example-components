import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePresentedFile } from '../hooks/use-presented-file';
import * as types from '../types';

const AdvanceIntervalMs = 90;

const ImmediateEndMs = 150;

const TransferId: types.UnsavedFileId = 'pending-1';

const transferring = {
  file: new File(['a document'], 'roadmap.pdf'),
  id: TransferId,
  name: 'roadmap.pdf',
  size: 2048,
};

const underway: types.FileQueueItem<null> = {
  ...transferring,
  progress: 1,
  state: types.FileState.Transferring,
};

const refused: types.FileQueueItem<null> = {
  ...transferring,
  error: 'It did not reach us.',
  progress: 1,
  state: types.FileState.Failed,
};

const landed: types.FileQueueItem<null> = {
  ...transferring,
  custom: null,
  state: types.FileState.Complete,
  storedId: 'doc-1',
  uploadedAt: 1_787_171_183_000,
};

const unconfirmed: types.FileQueueItem<null> = {
  ...transferring,
  state: types.FileState.Unconfirmed,
};

const stored: types.FileQueueItem<null> = {
  custom: null,
  id: 'doc-1',
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Saved,
  uploadedAt: 1_787_171_183_000,
};

const walk = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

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

const renderPresented = (initial: types.FileQueueItem<null>) =>
  renderHook((file: types.FileQueueItem<null>) => usePresentedFile(file), {
    initialProps: initial,
  });

describe('usePresentedFile', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('presents a transfer underway as itself, with an empty bar to start', () => {
    expect.assertions(1);
    const { result } = renderPresented(underway);
    expect(result.current).toStrictEqual({ file: underway, fraction: 0 });
  });

  it.each<[string, types.FileQueueItem<null>, number]>([
    ['refused', { ...refused, progress: 0.2 }, 0.2],
    ['landed', landed, 1],
    ['unconfirmed', unconfirmed, 1],
  ])('presents a file that had already %s as itself from its first render', (_label, file, at) => {
    expect.assertions(1);
    const { result } = renderPresented(file);
    expect(result.current).toStrictEqual({ file, fraction: at });
  });

  it.each<[string, types.FileQueueItem<null>]>([
    ['stored', stored],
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
  ])('presents a file the store lists as itself, with no bar to draw for it', (_label, file) => {
    expect.assertions(1);
    const { result } = renderPresented(file);
    expect(result.current).toStrictEqual({ file, fraction: null });
  });

  it('holds a failure as the transfer it was until the bar arrives, then presents it whole', () => {
    expect.assertions(3);
    const { rerender, result } = renderPresented(underway);
    walk(ImmediateEndMs + AdvanceIntervalMs);
    rerender(refused);
    expect(result.current.file).toStrictEqual({
      ...transferring,
      progress: result.current.fraction,
      state: types.FileState.Transferring,
    });
    expect(result.current.fraction).toBeLessThan(1);
    walk(AdvanceIntervalMs * 10);
    expect(result.current).toStrictEqual({ file: refused, fraction: 1 });
  });

  it('returns to the transferring presentation at once when a failed transfer is retried', () => {
    expect.assertions(1);
    const { rerender, result } = renderPresented({ ...refused, progress: 0.6 });
    rerender({ ...underway, progress: 0 });
    expect(result.current).toStrictEqual({ file: { ...underway, progress: 0 }, fraction: 0.6 });
  });

  it('presents an ending at once for a reader who asked for less motion', () => {
    expect.assertions(1);
    stubMatchMedia(true);
    const { rerender, result } = renderPresented(underway);
    rerender(landed);
    expect(result.current).toStrictEqual({ file: landed, fraction: 1 });
  });
});
