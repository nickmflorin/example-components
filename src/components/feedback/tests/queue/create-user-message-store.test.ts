import { DateTime, Settings } from 'luxon';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { QueuedUserMessage } from '../../queue/user-message-store';

import { createUserMessageStore } from '../../queue/user-message-store';

const RaisedAt = DateTime.fromISO('2026-09-24T19:30:00Z', { zone: 'utc' });

const RosterOutage: QueuedUserMessage = {
  children: 'Team markers are hidden until it loads.',
  queue: 'items-catalog',
  queueKey: 'roster-unavailable',
  status: 'warning',
  title: "We couldn't load your team",
};

const StartRefused: QueuedUserMessage = {
  queue: ['app', 'item-pane'],
  queueKey: 'start-refused',
  status: 'error',
  title: 'The session could not start',
};

describe('createUserMessageStore', () => {
  beforeEach(() => {
    Settings.now = () => RaisedAt.toMillis();
  });

  afterEach(() => {
    Settings.now = () => Date.now();
  });

  it('starts with no entries, no occurrences and no triggers', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    expect(store.getSnapshot()).toStrictEqual({
      entries: new Map(),
      occurrences: 0,
      triggers: new Map(),
    });
    expect(store.fallbackQueue).toBe('app');
  });

  it('begins an occurrence on dispatch, keeping the content apart from the queue props', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.dispatch(RosterOutage);
    const entry = store.getSnapshot().entries.get('roster-unavailable');
    expect(entry).toStrictEqual(
      expect.objectContaining({
        content: {
          children: 'Team markers are hidden until it loads.',
          status: 'warning',
          title: "We couldn't load your team",
        },
        isDismissed: false,
        isLasting: true,
        key: 'roster-unavailable',
        occurrence: 1,
        queues: ['items-catalog'],
        registrations: 0,
      }),
    );
    expect(entry?.raisedAt.toMillis()).toBe(RaisedAt.toMillis());
  });

  it('keeps a message naming several queues as one entry listing each of them', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.dispatch(StartRefused);
    expect(store.getSnapshot().entries.get('start-refused')?.queues).toStrictEqual([
      'app',
      'item-pane',
    ]);
  });

  it('treats a dispatch on a standing key as a new occurrence that is shown again', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.dispatch(RosterOutage);
    store.dismiss('roster-unavailable');
    store.dispatch({ ...RosterOutage, title: 'Still no team' });
    const entry = store.getSnapshot().entries.get('roster-unavailable');
    expect(entry?.content.title).toBe('Still no team');
    expect(entry).toStrictEqual(expect.objectContaining({ isDismissed: false, occurrence: 2 }));
    expect(store.getSnapshot().occurrences).toBe(2);
  });

  it('keeps the registrations a dispatched key already held', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.dispatch(RosterOutage);
    expect(store.getSnapshot().entries.get('roster-unavailable')?.registrations).toBe(1);
  });

  it('holds one occurrence between two registrations of a key', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.register(RosterOutage);
    expect(store.getSnapshot().entries.get('roster-unavailable')).toStrictEqual(
      expect.objectContaining({ occurrence: 1, registrations: 2 }),
    );
    expect(store.getSnapshot().occurrences).toBe(1);
  });

  it('ends the occurrence only when the last registration is withdrawn', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.register(RosterOutage);
    store.deregister('roster-unavailable');
    expect(store.getSnapshot().entries.get('roster-unavailable')?.registrations).toBe(1);
    store.deregister('roster-unavailable');
    expect(store.getSnapshot().entries.has('roster-unavailable')).toBe(false);
  });

  it('leaves a released message standing once its last registration is withdrawn', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.release('roster-unavailable');
    expect(store.getSnapshot().entries.get('roster-unavailable')).toStrictEqual(
      expect.objectContaining({ isDismissed: false, occurrence: 1, registrations: 0 }),
    );
    store.resolve('roster-unavailable');
    expect(store.getSnapshot().entries.has('roster-unavailable')).toBe(false);
  });

  it.each<[string, (store: ReturnType<typeof createUserMessageStore>) => void]>([
    [
      'a lasting sender released before a mounted one withdraws',
      store => {
        store.register(RosterOutage);
        store.register(RosterOutage);
        store.release('roster-unavailable');
        store.deregister('roster-unavailable');
      },
    ],
    [
      'a mounted sender withdrawn before a lasting one is released',
      store => {
        store.register(RosterOutage);
        store.register(RosterOutage);
        store.deregister('roster-unavailable');
        store.release('roster-unavailable');
      },
    ],
    [
      'a dispatched message a mounted sender registers and withdraws',
      store => {
        store.dispatch(RosterOutage);
        store.register(RosterOutage);
        store.deregister('roster-unavailable');
      },
    ],
  ])('leaves the message standing after %s', (_label, act) => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    act(store);
    expect(store.getSnapshot().entries.get('roster-unavailable')).toStrictEqual(
      expect.objectContaining({ isLasting: true, registrations: 0 }),
    );
  });

  it('renews a mounted message as a new occurrence that still ends on its withdrawal', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.dismiss('roster-unavailable');
    store.renew(RosterOutage);
    expect(store.getSnapshot().entries.get('roster-unavailable')).toStrictEqual(
      expect.objectContaining({
        isDismissed: false,
        isLasting: false,
        occurrence: 2,
        registrations: 1,
      }),
    );
    store.deregister('roster-unavailable');
    expect(store.getSnapshot().entries.has('roster-unavailable')).toBe(false);
  });

  it('renews a message resolved under its sender as a fresh occurrence nothing registers', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.resolve('roster-unavailable');
    store.renew(RosterOutage);
    expect(store.getSnapshot().entries.get('roster-unavailable')).toStrictEqual(
      expect.objectContaining({ isLasting: false, occurrence: 2, registrations: 0 }),
    );
  });

  it('never counts a released dispatch below zero registrations', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.dispatch(RosterOutage);
    store.release('roster-unavailable');
    expect(store.getSnapshot().entries.get('roster-unavailable')?.registrations).toBe(0);
  });

  it('keeps a dismissed message hidden while another component registers it', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.dismiss('roster-unavailable');
    store.register(RosterOutage);
    expect(store.getSnapshot().entries.get('roster-unavailable')?.isDismissed).toBe(true);
  });

  it('begins a fresh occurrence when a key is registered again after its last withdrawal', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.dismiss('roster-unavailable');
    store.deregister('roster-unavailable');
    store.register(RosterOutage);
    expect(store.getSnapshot().entries.get('roster-unavailable')).toStrictEqual(
      expect.objectContaining({ isDismissed: false, occurrence: 2 }),
    );
  });

  it('replaces the content and the queues of a standing message without a new occurrence', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.update({ ...RosterOutage, queue: ['app'], title: 'Your team is still loading' });
    const entry = store.getSnapshot().entries.get('roster-unavailable');
    expect(entry?.content.title).toBe('Your team is still loading');
    expect(entry).toStrictEqual(expect.objectContaining({ occurrence: 1, queues: ['app'] }));
  });

  it.each<[string, (store: ReturnType<typeof createUserMessageStore>) => void]>([
    ['an update carrying the same content and queues', store => store.update(RosterOutage)],
    ['an update of a key that is not standing', store => store.update(StartRefused)],
    ['a dismissal of a message already dismissed', store => store.dismiss('roster-unavailable')],
    ['a dismissal of a key that is not standing', store => store.dismiss('start-refused')],
    ['a resolution of a key that is not standing', store => store.resolve('start-refused')],
    ['a withdrawal of a key that is not standing', store => store.deregister('start-refused')],
    ['dismissing every message of a queue listing none', store => store.dismissAll('app')],
  ])('notifies no user for %s', (_label, act) => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.registerTrigger('items-catalog');
    store.register(RosterOutage);
    store.dismiss('roster-unavailable');
    const listener = vi.fn();
    store.subscribe(listener);
    act(store);
    expect(listener).not.toHaveBeenCalled();
  });

  it('notifies each user of a change until it unsubscribes', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.dispatch(RosterOutage);
    unsubscribe();
    store.dispatch(StartRefused);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ends an occurrence on resolve, whatever registers it', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.register(RosterOutage);
    store.register(RosterOutage);
    store.resolve('roster-unavailable');
    expect(store.getSnapshot().entries.size).toBe(0);
  });

  it('dismisses every message a queue lists and leaves the others', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    store.registerTrigger('items-catalog');
    store.dispatch(RosterOutage);
    store.dispatch(StartRefused);
    store.dismissAll('items-catalog');
    const { entries } = store.getSnapshot();
    expect(entries.get('roster-unavailable')?.isDismissed).toBe(true);
    expect(entries.get('start-refused')?.isDismissed).toBe(false);
  });

  it('counts the mounted triggers of each queue and forgets a queue left with none', () => {
    const store = createUserMessageStore({ fallbackQueue: 'app' });
    const withdrawHeader = store.registerTrigger('app');
    const withdrawSecond = store.registerTrigger('app');
    expect(store.getSnapshot().triggers.get('app')).toBe(2);
    withdrawSecond();
    expect(store.getSnapshot().triggers.get('app')).toBe(1);
    withdrawHeader();
    expect(store.getSnapshot().triggers.has('app')).toBe(false);
  });
});
