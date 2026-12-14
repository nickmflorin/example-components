import { describe, expect, it, vi } from 'vitest';

import type { FileQueueState } from '../hooks/file-queue/file-queue-machine';

import { createFileQueueStore } from '../hooks/file-queue/file-queue-store';
import * as types from '../types';

const pending: types.PendingFile = {
  file: new File(['a document'], 'roadmap.pdf'),
  id: 'pending-1',
  name: 'roadmap.pdf',
  size: 2048,
  state: types.FileState.Pending,
};

const Empty: FileQueueState<null> = { entered: [], held: new Set(), queued: [] };

const Holding: FileQueueState<null> = {
  entered: ['pending-1'],
  held: new Set(),
  queued: [pending],
};

describe('createFileQueueStore', () => {
  it('hands back the state it was created with until something is committed', () => {
    expect.assertions(1);
    expect(createFileQueueStore(Empty).getSnapshot()).toBe(Empty);
  });

  it('tells its users when a commit changes the state, and returns what it holds', () => {
    expect.assertions(3);
    const store = createFileQueueStore(Empty);
    const listener = vi.fn();
    store.subscribe(listener);
    expect(store.commit(() => Holding)).toBe(Holding);
    expect(store.getSnapshot()).toBe(Holding);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('says nothing when a commit leaves the state as it was', () => {
    expect.assertions(1);
    const store = createFileQueueStore(Empty);
    const listener = vi.fn();
    store.subscribe(listener);
    store.commit(current => current);
    expect(listener).not.toHaveBeenCalled();
  });

  it('stops telling a user that has unsubscribed', () => {
    expect.assertions(1);
    const store = createFileQueueStore(Empty);
    const listener = vi.fn();
    store.subscribe(listener)();
    store.commit(() => Holding);
    expect(listener).not.toHaveBeenCalled();
  });

  it('commits a transition and returns the file it produced', () => {
    expect.assertions(2);
    const store = createFileQueueStore(Empty);
    expect(store.transition(() => ({ item: pending, state: Holding }))).toBe(pending);
    expect(store.getSnapshot()).toBe(Holding);
  });

  it('passes a transition that found no file through as null, committing nothing', () => {
    expect.assertions(2);
    const store = createFileQueueStore(Empty);
    expect(store.transition(() => null)).toBeNull();
    expect(store.getSnapshot()).toBe(Empty);
  });
});
