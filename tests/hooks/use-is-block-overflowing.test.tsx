import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useIsBlockOverflowing } from '../../src/hooks/use-is-block-overflowing';

const Callbacks = new Set<() => void>();

const ObserveSpy = vi.fn<(element: Element) => void>();

const DisconnectSpy = vi.fn();

class StubResizeObserver {
  private readonly callback: () => void;

  constructor(callback: () => void) {
    this.callback = callback;
    Callbacks.add(callback);
  }

  disconnect(): void {
    DisconnectSpy();
    Callbacks.delete(this.callback);
  }

  observe(element: Element): void {
    ObserveSpy(element);
  }

  unobserve(): void {
    return undefined;
  }
}

const fireResize = (): void => {
  act(() => {
    Callbacks.forEach(callback => callback());
  });
};

const sizedElement = (heights: { clientHeight: number; scrollHeight: number }): HTMLElement => {
  const element = document.createElement('div');
  Object.defineProperties(element, {
    clientHeight: { configurable: true, value: heights.clientHeight, writable: true },
    scrollHeight: { configurable: true, value: heights.scrollHeight, writable: true },
  });
  return element;
};

interface HookProps {
  readonly element: HTMLElement | null;
}

const MutationCallbacks = new Set<() => void>();

const MutationDisconnectSpy = vi.fn();

class StubMutationObserver {
  private readonly callback: () => void;

  constructor(callback: () => void) {
    this.callback = callback;
    MutationCallbacks.add(callback);
  }

  disconnect(): void {
    MutationDisconnectSpy();
    MutationCallbacks.delete(this.callback);
  }

  observe(): void {
    return undefined;
  }
}

const fireMutation = (): void => {
  act(() => {
    MutationCallbacks.forEach(callback => callback());
  });
};

describe('useIsBlockOverflowing', () => {
  beforeEach(() => {
    Callbacks.clear();
    MutationCallbacks.clear();
    ObserveSpy.mockClear();
    DisconnectSpy.mockClear();
    MutationDisconnectSpy.mockClear();
    vi.stubGlobal('ResizeObserver', StubResizeObserver);
    vi.stubGlobal('MutationObserver', StubMutationObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('observes a child added later and reads the overflow again', () => {
    const element = sizedElement({ clientHeight: 100, scrollHeight: 100 });
    const { result } = renderHook(() => useIsBlockOverflowing(element));
    fireResize();
    expect(result.current).toBe(false);
    const added = document.createElement('p');
    element.append(added);
    Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 250 });
    fireMutation();
    expect(ObserveSpy.mock.calls.map(([observed]) => observed)).toContain(added);
    expect(result.current).toBe(true);
  });

  it('disconnects its mutation observer when it unmounts', () => {
    const element = sizedElement({ clientHeight: 100, scrollHeight: 100 });
    const { unmount } = renderHook(() => useIsBlockOverflowing(element));
    unmount();
    expect(MutationDisconnectSpy).toHaveBeenCalledTimes(1);
  });

  it('is false for a null element, which it observes nothing of', () => {
    const { result } = renderHook(() => useIsBlockOverflowing(null));
    fireResize();
    expect(result.current).toBe(false);
    expect(ObserveSpy).not.toHaveBeenCalled();
  });

  it('is true once the observer reports content taller than the element', () => {
    const element = sizedElement({ clientHeight: 100, scrollHeight: 250 });
    const { result } = renderHook(() => useIsBlockOverflowing(element));
    fireResize();
    expect(result.current).toBe(true);
  });

  it.each<[string, number, number]>([
    ['content exactly as tall as the element', 100, 100],
    ['content shorter than the element', 100, 40],
  ])('is false for %s', (_label, clientHeight, scrollHeight) => {
    const element = sizedElement({ clientHeight, scrollHeight });
    const { result } = renderHook(() => useIsBlockOverflowing(element));
    fireResize();
    expect(result.current).toBe(false);
  });

  it('reads again each time the observer fires', () => {
    const element = sizedElement({ clientHeight: 100, scrollHeight: 250 });
    const { result } = renderHook(() => useIsBlockOverflowing(element));
    fireResize();
    expect(result.current).toBe(true);
    Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 80 });
    fireResize();
    expect(result.current).toBe(false);
  });

  it('observes the element and each of its children', () => {
    const element = sizedElement({ clientHeight: 100, scrollHeight: 100 });
    const first = document.createElement('p');
    const second = document.createElement('p');
    element.append(first, second);
    renderHook(() => useIsBlockOverflowing(element));
    expect(ObserveSpy.mock.calls.map(([observed]) => observed)).toStrictEqual([
      element,
      first,
      second,
    ]);
  });

  it('is false again once the element it was given is withdrawn', () => {
    const element = sizedElement({ clientHeight: 100, scrollHeight: 250 });
    const initialProps: HookProps = { element };
    const { rerender, result } = renderHook(
      ({ element: observed }) => useIsBlockOverflowing(observed),
      { initialProps },
    );
    fireResize();
    expect(result.current).toBe(true);
    rerender({ element: null });
    expect(result.current).toBe(false);
  });

  it('disconnects its observer when it unmounts', () => {
    const element = sizedElement({ clientHeight: 100, scrollHeight: 250 });
    const { unmount } = renderHook(() => useIsBlockOverflowing(element));
    unmount();
    expect(DisconnectSpy).toHaveBeenCalledTimes(1);
  });
});
