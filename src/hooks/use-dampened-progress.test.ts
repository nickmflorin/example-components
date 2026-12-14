import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ProgressTarget } from './use-dampened-progress';

import { useDampenedProgress } from './use-dampened-progress';

const AdvanceIntervalMs = 90;

const ImmediateEndMs = 150;

/**
 * Defines the smallest step each pace takes, which is the step every tick takes once the random
 * draw is pinned to zero, so a walk's position after any number of ticks is a sum rather than a
 * range.
 */
const MinAdvance = 0.03;
const MinClosingAdvance = 0.12;

const underway = (fraction: number): ProgressTarget => ({ fraction, isTerminal: false });

const ended = (fraction: number): ProgressTarget => ({ fraction, isTerminal: true });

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

const renderProgress = (initial: null | ProgressTarget) =>
  renderHook((target: null | ProgressTarget) => useDampenedProgress(target), {
    initialProps: initial,
  });

describe('useDampenedProgress', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    stubMatchMedia(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('starts empty for a transfer underway, whatever it is already reporting', () => {
    expect.assertions(1);
    const { result } = renderProgress(underway(1));
    expect(result.current).toStrictEqual({ fraction: 0, isSettled: false });
  });

  it.each<[string, number]>([
    ['full', 1],
    ['partway', 0.4],
    ['empty', 0],
  ])('starts settled at the fraction of a transfer that had already ended %s', (_label, at) => {
    expect.assertions(1);
    const { result } = renderProgress(ended(at));
    expect(result.current).toStrictEqual({ fraction: at, isSettled: true });
  });

  it('walks toward what a transfer underway reports rather than jumping to it', () => {
    expect.assertions(1);
    const { result } = renderProgress(underway(1));
    walk(AdvanceIntervalMs);
    expect(result.current.fraction).toBeCloseTo(MinAdvance);
  });

  it('settles on the reported fraction and stays there', () => {
    expect.assertions(2);
    const { result } = renderProgress(underway(0.5));
    walk(AdvanceIntervalMs * 40);
    expect(result.current.fraction).toBe(0.5);
    walk(AdvanceIntervalMs * 10);
    expect(result.current.fraction).toBe(0.5);
  });

  it('holds where it stopped when there is nothing to walk toward', () => {
    expect.assertions(1);
    const { rerender, result } = renderProgress(underway(1));
    walk(AdvanceIntervalMs * 3);
    const reached = result.current.fraction;
    rerender(null);
    walk(AdvanceIntervalMs * 10);
    expect(result.current.fraction).toBe(reached);
  });

  it('never walks backwards when a transfer restarts below where the bar stands', () => {
    expect.assertions(3);
    const { rerender, result } = renderProgress(ended(0.6));
    rerender(underway(0));
    expect(result.current).toStrictEqual({ fraction: 0.6, isSettled: false });
    walk(AdvanceIntervalMs * 10);
    expect(result.current.fraction).toBe(0.6);
    rerender(underway(1));
    walk(AdvanceIntervalMs);
    expect(result.current.fraction).toBeCloseTo(0.6 + MinAdvance);
  });

  it('closes on a transfer that has ended at a faster pace than it keeps with one underway', () => {
    expect.assertions(1);
    const { rerender, result } = renderProgress(underway(1));
    walk(ImmediateEndMs + AdvanceIntervalMs);
    const reached = result.current.fraction;
    rerender(ended(1));
    walk(AdvanceIntervalMs);
    expect(result.current.fraction).toBeCloseTo(reached + MinClosingAdvance);
  });

  it('reports settled only once the bar has arrived where the transfer ended', () => {
    expect.assertions(2);
    const { rerender, result } = renderProgress(underway(1));
    walk(ImmediateEndMs + AdvanceIntervalMs);
    rerender(ended(1));
    expect(result.current.isSettled).toBe(false);
    walk(AdvanceIntervalMs * 10);
    expect(result.current).toStrictEqual({ fraction: 1, isSettled: true });
  });

  it('snaps to an ending that lands inside the immediate window of the walk starting', () => {
    expect.assertions(1);
    const { rerender, result } = renderProgress(underway(1));
    walk(ImmediateEndMs / 2);
    rerender(ended(1));
    walk(0);
    expect(result.current).toStrictEqual({ fraction: 1, isSettled: true });
  });

  it('snaps again for an ending inside the window of a walk that a retry restarted', () => {
    expect.assertions(1);
    const { rerender, result } = renderProgress(underway(1));
    walk(ImmediateEndMs + AdvanceIntervalMs * 3);
    rerender(ended(0.4));
    walk(AdvanceIntervalMs * 10);
    rerender(underway(0));
    walk(ImmediateEndMs / 2);
    rerender(ended(1));
    walk(0);
    expect(result.current).toStrictEqual({ fraction: 1, isSettled: true });
  });

  it('draws what the transfer reports at once for a reader who asked for less motion', () => {
    expect.assertions(3);
    stubMatchMedia(true);
    const { rerender, result } = renderProgress(underway(0.4));
    expect(result.current).toStrictEqual({ fraction: 0.4, isSettled: false });
    rerender(ended(1));
    expect(result.current).toStrictEqual({ fraction: 1, isSettled: true });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops advancing once its consumer is gone', () => {
    expect.assertions(1);
    const { unmount } = renderProgress(underway(1));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
