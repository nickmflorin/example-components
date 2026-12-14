import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { ScrollEdge, ScrollToEdgeTarget } from '../../src/hooks/use-scroll-to-edge';

import { useScrollToEdge } from '../../src/hooks/use-scroll-to-edge';

const scrollTo = vi.fn();

const observe = vi.fn();

const disconnect = vi.fn();

const ResizeCallbacks: (() => void)[] = [];

const ViewportHeight = 400;

const ClientHeight = 100;

const GestureEvents = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;

const ViewportCallbacks: (() => void)[] = [];

const disconnectViewport = vi.fn();

class TestResizeObserver {
  private isViewport = false;

  public constructor(private readonly callback: () => void) {}

  public disconnect(): void {
    (this.isViewport ? disconnectViewport : disconnect)();
  }

  public observe(target: Element): void {
    this.isViewport = target.matches('[data-slot="scroll-area-viewport"]');
    if (this.isViewport) {
      ViewportCallbacks.push(this.callback);
      return;
    }
    observe(target);
    ResizeCallbacks.push(this.callback);
  }
}

interface TestScrollbackProps {
  readonly edge?: ScrollEdge;
  readonly hasContent?: boolean;
  readonly hasViewport?: boolean;
  readonly items: readonly string[];
  readonly memoryKey?: string;
}

const TargetsOf: Record<ScrollEdge, (memoryKey: string | undefined) => ScrollToEdgeTarget> = {
  bottom: memoryKey => ({ edge: 'bottom', memoryKey }),
  top: () => ({ edge: 'top' }),
};

const TestScrollback: FC<TestScrollbackProps> = ({
  edge = 'bottom',
  hasContent = true,
  hasViewport = true,
  items,
  memoryKey,
}) => {
  const { hasNewItems, pin, scrollRef } = useScrollToEdge(items, TargetsOf[edge](memoryKey));
  return (
    <>
      <div data-testid='scroll-area' ref={scrollRef}>
        {hasViewport ? (
          <div data-slot='scroll-area-viewport' data-testid='viewport'>
            {hasContent ? <div data-testid='content' /> : null}
          </div>
        ) : null}
      </div>
      <output data-testid='has-new-items'>{String(hasNewItems)}</output>
      <button onClick={pin} type='button'>
        Pin
      </button>
    </>
  );
};

const TestDetachedScrollback: FC<Pick<TestScrollbackProps, 'items' | 'memoryKey'>> = ({
  items,
  memoryKey,
}) => {
  useScrollToEdge(items, { edge: 'bottom', memoryKey });
  return null;
};

const scrollViewportTo = (top: number): void => {
  const viewport = screen.getByTestId('viewport');
  Object.defineProperty(viewport, 'scrollTop', { configurable: true, value: top });
  fireEvent.scroll(viewport);
};

describe('useScrollToEdge', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = scrollTo;
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => ViewportHeight,
    });
    scrollTo.mockClear();
  });

  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollHeight');
  });

  it('pins the viewport to its end when the contents change, and not otherwise', () => {
    const items = ['first'];
    const { rerender } = render(<TestScrollback items={items} />);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });

    rerender(<TestScrollback items={items} />);
    expect(scrollTo).toHaveBeenCalledTimes(1);

    rerender(<TestScrollback items={[...items, 'second']} />);
    expect(scrollTo).toHaveBeenCalledTimes(2);
  });

  it('pins the viewport to its start when asked for the top', () => {
    render(<TestScrollback edge='top' items={['first']} />);
    expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: 0 });
  });

  it('does nothing while the scroll area has no viewport to move', () => {
    render(<TestScrollback hasViewport={false} items={['first']} />);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does nothing while the ref is attached to nothing', () => {
    render(<TestDetachedScrollback items={['first']} />);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  describe('following the reader', () => {
    const scrollAwayFromEdge = (): void => {
      fireEvent.wheel(screen.getByTestId('scroll-area'));
      scrollViewportTo(0);
    };

    it('stays pinned after a pointer press with no scroll, and follows the next change', () => {
      const items = ['first'];
      const { rerender } = render(<TestScrollback items={items} />);
      fireEvent.pointerDown(screen.getByTestId('scroll-area'));
      scrollTo.mockClear();
      rerender(<TestScrollback items={[...items, 'second']} />);
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
      expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'smooth', top: ViewportHeight });
    });

    it.each<[string, ScrollEdge, number, string]>([
      ['5px from the bottom edge', 'bottom', ViewportHeight - 5, 'true'],
      ['4px from the bottom edge', 'bottom', ViewportHeight - 4, 'false'],
      ['at the bottom edge', 'bottom', ViewportHeight, 'false'],
      ['5px from the top edge', 'top', 5, 'true'],
      ['4px from the top edge', 'top', 4, 'false'],
    ])('settles the pin for a user scroll %s', (_label, edge, top, hasNewItems) => {
      const { rerender } = render(<TestScrollback edge={edge} items={['first']} />);
      fireEvent.wheel(screen.getByTestId('scroll-area'));
      scrollViewportTo(top);
      rerender(<TestScrollback edge={edge} items={['first', 'second']} />);
      expect(screen.getByTestId('has-new-items')).toHaveTextContent(hasNewItems);
    });

    it('ignores scroll events that no user input came before', () => {
      const { rerender } = render(<TestScrollback items={['first']} />);
      scrollViewportTo(0);
      rerender(<TestScrollback items={['first', 'second']} />);
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
    });

    it('pins again, with no button press, when the reader scrolls back to the edge', () => {
      const { rerender } = render(<TestScrollback items={['first']} />);
      scrollAwayFromEdge();
      fireEvent.wheel(screen.getByTestId('scroll-area'));
      scrollViewportTo(ViewportHeight - 4);
      rerender(<TestScrollback items={['first', 'second']} />);
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
    });

    it('makes no scroll while unpinned, and reports the new items', () => {
      const items = ['first'];
      const { rerender } = render(<TestScrollback items={items} />);
      scrollAwayFromEdge();
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
      scrollTo.mockClear();
      rerender(<TestScrollback items={[...items, 'second']} />);
      expect(scrollTo).not.toHaveBeenCalled();
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('true');
    });

    it('keeps reporting the new items when the reader scrolls again while unpinned', () => {
      const { rerender } = render(<TestScrollback items={['first']} />);
      scrollAwayFromEdge();
      rerender(<TestScrollback items={['first', 'second']} />);
      scrollAwayFromEdge();
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('true');
    });

    it('reports no new items for the items already shown when the reader scrolled away', () => {
      const items = ['first'];
      const { rerender } = render(<TestScrollback items={items} />);
      rerender(<TestScrollback items={[...items, 'second']} />);
      scrollAwayFromEdge();
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
    });

    it('pins and scrolls smoothly to the edge when the items changed since it unpinned', () => {
      const items = ['first'];
      const { rerender } = render(<TestScrollback items={items} />);
      scrollAwayFromEdge();
      rerender(<TestScrollback items={[...items, 'second']} />);
      scrollTo.mockClear();
      fireEvent.click(screen.getByRole('button', { name: 'Pin' }));
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ behavior: 'smooth', top: ViewportHeight });
    });

    it('never unpins on the scroll events of its own smooth scroll', () => {
      const items = ['first'];
      const { rerender } = render(<TestScrollback items={items} />);
      scrollAwayFromEdge();
      rerender(<TestScrollback items={[...items, 'second']} />);
      fireEvent.click(screen.getByRole('button', { name: 'Pin' }));
      scrollViewportTo(100);
      rerender(<TestScrollback items={[...items, 'second', 'third']} />);
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
    });

    it.each<[string, () => void, string]>([
      [
        'stays pinned for a pointer press on the content',
        () => fireEvent.pointerDown(screen.getByTestId('content')),
        'false',
      ],
      [
        'unpins for a pointer press outside the viewport, on the scrollbar',
        () => fireEvent.pointerDown(screen.getByTestId('scroll-area')),
        'true',
      ],
      ['unpins for a wheel', () => fireEvent.wheel(screen.getByTestId('content')), 'true'],
      [
        'unpins for a pointer press on the content after scrollend',
        () => {
          fireEvent(screen.getByTestId('viewport'), new Event('scrollend'));
          fireEvent.pointerDown(screen.getByTestId('content'));
        },
        'true',
      ],
      [
        'unpins for a pointer press on the content once a scroll with no scrollend times out',
        () => {
          vi.advanceTimersByTime(1000);
          fireEvent.pointerDown(screen.getByTestId('content'));
        },
        'true',
      ],
    ])('while its own smooth scroll runs, %s', (_label, interrupt, hasNewItems) => {
      vi.useFakeTimers();
      const { rerender } = render(<TestScrollback items={['first']} />);
      rerender(<TestScrollback items={['first', 'second']} />);
      interrupt();
      scrollViewportTo(100);
      rerender(<TestScrollback items={['first', 'second', 'third']} />);
      expect(screen.getByTestId('has-new-items')).toHaveTextContent(hasNewItems);
      vi.useRealTimers();
    });

    it('pins and scrolls instantly to the edge when the items did not change', () => {
      const { rerender } = render(<TestScrollback items={['first']} />);
      rerender(<TestScrollback items={['first', 'second']} />);
      scrollAwayFromEdge();
      scrollTo.mockClear();
      fireEvent.click(screen.getByRole('button', { name: 'Pin' }));
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
        behavior: 'instant',
        top: ViewportHeight,
      });
    });

    it('opens pinned at the bottom of another conversation when the memoryKey changes', () => {
      const { rerender } = render(<TestScrollback items={['first']} memoryKey='switched-from' />);
      scrollAwayFromEdge();
      scrollTo.mockClear();
      rerender(<TestScrollback items={['other']} memoryKey='switched-to' />);
      expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
        behavior: 'instant',
        top: ViewportHeight,
      });
    });
  });

  describe('without a ResizeObserver', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('still makes the first position, and tears down without error', () => {
      vi.stubGlobal('ResizeObserver', undefined);
      const { unmount } = render(<TestScrollback items={['first']} />);
      expect(scrollTo).toHaveBeenCalledTimes(1);
      expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });
      expect(unmount).not.toThrow();
    });
  });

  describe('with a ResizeObserver', () => {
    beforeEach(() => {
      ResizeCallbacks.length = 0;
      observe.mockClear();
      disconnect.mockClear();
      vi.stubGlobal('ResizeObserver', TestResizeObserver);
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('pins the edge again when the viewport resizes, even after a touch', () => {
      ViewportCallbacks.length = 0;
      render(<TestScrollback items={['first']} />);
      fireEvent.touchStart(screen.getByTestId('content'));
      scrollTo.mockClear();
      ViewportCallbacks.at(-1)?.();
      expect(scrollTo).not.toHaveBeenCalled();
      ViewportCallbacks.at(-1)?.();
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
        behavior: 'instant',
        top: ViewportHeight,
      });
    });

    it('stops watching the viewport once the reader scrolls away', () => {
      render(<TestScrollback items={['first']} />);
      disconnectViewport.mockClear();
      fireEvent.wheel(screen.getByTestId('content'));
      scrollViewportTo(0);
      expect(disconnectViewport).toHaveBeenCalledTimes(1);
    });

    it('observes the content the viewport holds', () => {
      render(<TestScrollback items={['first']} />);
      expect(observe).toHaveBeenCalledTimes(1);
      expect(observe).toHaveBeenCalledWith(screen.getByTestId('content'));
    });

    it('pins the edge again, instantly, each time the content resizes', () => {
      render(<TestScrollback items={['first']} />);
      expect(ResizeCallbacks).toHaveLength(1);
      scrollTo.mockClear();
      ResizeCallbacks.forEach(callback => callback());
      expect(scrollTo).toHaveBeenCalledTimes(1);
      expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });
    });

    it('does not observe while the viewport holds no content', () => {
      const { unmount } = render(<TestScrollback hasContent={false} items={['first']} />);
      expect(ResizeCallbacks).toHaveLength(0);
      expect(observe).not.toHaveBeenCalled();
      expect(scrollTo).toHaveBeenCalledTimes(1);
      expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });
      expect(unmount).not.toThrow();
    });

    it.each<[string]>(GestureEvents.map(type => [type]))(
      'stops pinning and removes every listener on the first %s',
      type => {
        render(<TestScrollback items={['first']} />);
        const area = screen.getByTestId('scroll-area');
        const removeEventListener = vi.spyOn(area, 'removeEventListener');
        area.dispatchEvent(new Event(type));
        expect(disconnect).toHaveBeenCalledTimes(1);
        expect(removeEventListener.mock.calls.map(([removed]) => removed).sort()).toStrictEqual([
          ...GestureEvents,
        ]);

        GestureEvents.forEach(other => area.dispatchEvent(new Event(other)));
        expect(disconnect).toHaveBeenCalledTimes(1);
      },
    );

    it('tears the pin down on unmount', () => {
      const { unmount } = render(<TestScrollback items={['first']} />);
      const removeEventListener = vi.spyOn(
        screen.getByTestId('scroll-area'),
        'removeEventListener',
      );
      unmount();
      expect(disconnect).toHaveBeenCalledTimes(1);
      expect(removeEventListener).toHaveBeenCalledTimes(GestureEvents.length * 2);
    });

    it('tears the pin down when the items change, and then scrolls smoothly', () => {
      const items = ['first'];
      const { rerender } = render(<TestScrollback items={items} />);
      const removeEventListener = vi.spyOn(
        screen.getByTestId('scroll-area'),
        'removeEventListener',
      );
      rerender(<TestScrollback items={[...items, 'second']} />);
      expect(disconnect).toHaveBeenCalledTimes(1);
      expect(removeEventListener).toHaveBeenCalledTimes(GestureEvents.length);
      expect(observe).toHaveBeenCalledTimes(2);
      expect(scrollTo).toHaveBeenCalledTimes(2);
      expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'smooth', top: ViewportHeight });
    });

    it('holds the edge beside a smooth scroll, from the first resize after observing', () => {
      const { rerender } = render(<TestScrollback items={['first']} />);
      rerender(<TestScrollback items={['first', 'second']} />);
      scrollTo.mockClear();
      ResizeCallbacks.at(-1)?.();
      expect(scrollTo).not.toHaveBeenCalled();
      ResizeCallbacks.at(-1)?.();
      expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
        behavior: 'instant',
        top: ViewportHeight,
      });
    });

    it('pins instantly again when the edge changes and the list does not', () => {
      const items = ['first'];
      const { rerender } = render(<TestScrollback items={items} />);
      rerender(<TestScrollback edge='top' items={items} />);
      expect(disconnect).toHaveBeenCalledTimes(1);
      expect(observe).toHaveBeenCalledTimes(2);
      expect(scrollTo).toHaveBeenCalledTimes(2);
      expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: 0 });
    });

    describe('with a memoryKey', () => {
      const items = ['first'];

      beforeEach(() => {
        Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
          configurable: true,
          get: () => ClientHeight,
        });
      });

      afterEach(() => {
        Reflect.deleteProperty(HTMLElement.prototype, 'clientHeight');
        vi.restoreAllMocks();
      });

      it('restores the distance the reader was off the bottom, instead of pinning', () => {
        const view = render(<TestScrollback items={items} memoryKey='restores' />);
        scrollViewportTo(120);
        view.unmount();
        observe.mockClear();
        scrollTo.mockClear();

        render(<TestScrollback items={items} memoryKey='restores' />);
        expect(scrollTo).toHaveBeenCalledTimes(1);
        expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: 120 });
        expect(observe).not.toHaveBeenCalled();
      });

      it('keeps a restored key unpinned through the scroll event of the restore itself', () => {
        const { rerender } = render(<TestScrollback items={items} memoryKey='round-trip-b' />);
        const area = screen.getByTestId('scroll-area');
        fireEvent.wheel(area);
        scrollViewportTo(120);
        rerender(<TestScrollback items={items} memoryKey='round-trip-a' />);
        fireEvent.wheel(area);
        scrollViewportTo(0);
        scrollTo.mockClear();

        rerender(<TestScrollback items={items} memoryKey='round-trip-b' />);
        expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ behavior: 'instant', top: 120 });
        scrollViewportTo(ViewportHeight - ClientHeight);
        rerender(<TestScrollback items={[...items, 'second']} memoryKey='round-trip-b' />);
        expect(screen.getByTestId('has-new-items')).toHaveTextContent('true');
      });

      it('recalls a remembered position as often as it is asked for', () => {
        const view = render(<TestScrollback items={items} memoryKey='recalled-twice' />);
        scrollViewportTo(120);
        view.unmount();
        scrollTo.mockClear();

        render(
          <>
            <TestScrollback items={items} memoryKey='recalled-twice' />
            <TestScrollback items={items} memoryKey='recalled-twice' />
          </>,
        );
        expect(scrollTo.mock.calls).toStrictEqual([
          [{ behavior: 'instant', top: 120 }],
          [{ behavior: 'instant', top: 120 }],
        ]);
      });

      it('starts unpinned at a restored position, and follows no later change of the items', () => {
        const view = render(<TestScrollback items={items} memoryKey='restored-unpinned' />);
        scrollViewportTo(120);
        view.unmount();

        const { rerender } = render(<TestScrollback items={items} memoryKey='restored-unpinned' />);
        expect(screen.getByTestId('has-new-items')).toHaveTextContent('false');
        scrollTo.mockClear();
        rerender(<TestScrollback items={[...items, 'second']} memoryKey='restored-unpinned' />);
        expect(scrollTo).not.toHaveBeenCalled();
        expect(screen.getByTestId('has-new-items')).toHaveTextContent('true');
      });

      it('pins to the bottom when the reader was at the bottom', () => {
        const view = render(<TestScrollback items={items} memoryKey='at-bottom' />);
        scrollViewportTo(ViewportHeight - ClientHeight);
        view.unmount();
        observe.mockClear();
        scrollTo.mockClear();

        render(<TestScrollback items={items} memoryKey='at-bottom' />);
        expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });
        expect(observe).toHaveBeenCalledTimes(1);
      });

      it('pins to the bottom once the remembered position is ten seconds old', () => {
        const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
        const view = render(<TestScrollback items={items} memoryKey='expired' />);
        scrollViewportTo(120);
        view.unmount();
        now.mockReturnValue(11_000);
        observe.mockClear();
        scrollTo.mockClear();

        render(<TestScrollback items={items} memoryKey='expired' />);
        expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });
        expect(observe).toHaveBeenCalledTimes(1);
      });

      it('restores a remembered position that is just inside the ten seconds', () => {
        const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
        const view = render(<TestScrollback items={items} memoryKey='fresh' />);
        scrollViewportTo(120);
        view.unmount();
        now.mockReturnValue(10_999);
        observe.mockClear();

        render(<TestScrollback items={items} memoryKey='fresh' />);
        expect(observe).not.toHaveBeenCalled();
      });

      it('remembers the old key by where the reader was, not by the content replacing it', () => {
        const view = render(<TestScrollback items={items} memoryKey='replaced' />);
        scrollViewportTo(120);
        Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
          configurable: true,
          get: () => ViewportHeight * 3,
        });
        view.rerender(<TestScrollback items={['other']} memoryKey='replacement' />);
        view.unmount();
        Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
          configurable: true,
          get: () => ViewportHeight,
        });
        scrollTo.mockClear();

        render(<TestScrollback items={items} memoryKey='replaced' />);
        expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: 120 });
      });

      it('refuses a memoryKey on an area pinned to the top', () => {
        expectTypeOf<{ edge: 'top'; memoryKey: string }>().not.toExtend<ScrollToEdgeTarget>();
      });

      it('pins to the bottom when only another key was remembered', () => {
        const view = render(<TestScrollback items={items} memoryKey='other' />);
        scrollViewportTo(120);
        view.unmount();
        observe.mockClear();
        scrollTo.mockClear();

        render(<TestScrollback items={items} memoryKey='unrelated' />);
        expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });
        expect(observe).toHaveBeenCalledTimes(1);
      });

      it('remembers nothing when the area has no viewport at unmount', () => {
        const view = render(<TestScrollback items={items} memoryKey='no-viewport' />);
        view.rerender(<TestScrollback hasViewport={false} items={items} memoryKey='no-viewport' />);
        view.unmount();
        observe.mockClear();
        scrollTo.mockClear();

        render(<TestScrollback items={items} memoryKey='no-viewport' />);
        expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'instant', top: ViewportHeight });
        expect(observe).toHaveBeenCalledTimes(1);
      });

      it('does nothing while the ref is attached to nothing', () => {
        const { unmount } = render(<TestDetachedScrollback items={items} memoryKey='detached' />);
        expect(scrollTo).not.toHaveBeenCalled();
        expect(unmount).not.toThrow();
      });
    });
  });
});
