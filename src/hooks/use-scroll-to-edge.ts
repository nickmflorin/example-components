import type { RefObject } from 'react';
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { ScrollAreaViewportSelector } from '../components/structural/scroll-area-viewport';

const UserScrollEvents = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;

export type ScrollEdge = 'bottom' | 'top';

interface ScrollEdgeBehavior {
  readonly distance: (viewport: HTMLElement) => number;
  readonly offset: (viewport: HTMLElement) => number;
}

const Edges = {
  bottom: {
    distance: viewport => viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop,
    offset: viewport => viewport.scrollHeight,
  },
  top: {
    distance: viewport => viewport.scrollTop,
    offset: () => 0,
  },
} as const satisfies Record<ScrollEdge, ScrollEdgeBehavior>;

const EdgeSlackPx = 4;

const OwnScrollTimeoutMs = 1000;

interface ScrollAreaElements {
  readonly area: HTMLElement;
  readonly viewport: HTMLElement;
}

interface PinToEdgeOptions {
  readonly behavior: 'instant' | 'smooth';
}

const OwnScrollTimers: Record<
  PinToEdgeOptions['behavior'],
  (onTimeout: () => void) => ReturnType<typeof setTimeout> | undefined
> = {
  instant: () => undefined,
  smooth: onTimeout => setTimeout(onTimeout, OwnScrollTimeoutMs),
};

const pinToEdge = (
  { area, viewport }: ScrollAreaElements,
  edge: ScrollEdge,
  { behavior }: PinToEdgeOptions,
): (() => void) => {
  const content = viewport.firstElementChild;
  if (typeof ResizeObserver === 'undefined' || content === null) {
    return () => undefined;
  }
  const isSmoothOpening = behavior === 'smooth';
  let isOpeningReportDue = isSmoothOpening;
  const observer = new ResizeObserver(() => {
    if (isOpeningReportDue) {
      isOpeningReportDue = false;
      return;
    }
    viewport.scrollTo({ behavior: 'instant', top: Edges[edge].offset(viewport) });
  });

  const stop = (): void => {
    observer.disconnect();
    for (const type of UserScrollEvents) {
      area.removeEventListener(type, stop);
    }
  };

  observer.observe(content);
  for (const type of UserScrollEvents) {
    area.addEventListener(type, stop, { passive: true });
  }
  return stop;
};

const ScrollMemoryLifetimeMs = 10_000;

const ScrollMemory = new Map<string, { readonly at: number; readonly distance: number }>();

const rememberScrollOffset = (key: string, distance: number): void => {
  ScrollMemory.set(key, { at: performance.now(), distance });
};

const recallScrollOffset = (key: string): null | number => {
  const remembered = ScrollMemory.get(key);
  return remembered !== undefined &&
    remembered.distance > 1 &&
    performance.now() - remembered.at < ScrollMemoryLifetimeMs
    ? remembered.distance
    : null;
};

/**
 * Defines the edge a scroll area pins to, with the key a bottom-pinned area keeps its position
 * under across a remount.
 */
export type ScrollToEdgeTarget =
  | {
      readonly edge: 'bottom';
      /**
       * The key the area's last distance from the bottom is recorded under when the area unmounts
       * or the key changes, so that a mount or a change to the same key within
       * {@link ScrollMemoryLifetimeMs} restores a distance off the edge rather than pinning to the
       * bottom.
       */
      readonly memoryKey?: string;
    }
  | { readonly edge: 'top'; readonly memoryKey?: never };

/**
 * Defines what {@link useScrollToEdge} hands back for the scroll area it pins.
 */
export interface ScrollToEdge {
  /**
   * The flag that the items changed while the area was unpinned.
   */
  readonly hasNewItems: boolean;
  /**
   * The means to pin the area back to its edge, as the reader's own return to the edge would.
   */
  readonly pin: () => void;
  readonly scrollRef: RefObject<HTMLDivElement | null>;
}

type ScrollPinState<T> = (
  | { readonly isPinned: false; readonly unpinnedItems: readonly T[] }
  | { readonly isPinned: true; readonly unpinnedItems?: never }
) & { readonly memoryKey: string | undefined };

interface HandledScroll<T> {
  readonly items: readonly T[];
  readonly memoryKey: string | undefined;
}

const openingPinningOf = <T>(
  items: readonly T[],
  memoryKey: string | undefined,
): ScrollPinState<T> =>
  memoryKey !== undefined && recallScrollOffset(memoryKey) !== null
    ? { isPinned: false, memoryKey, unpinnedItems: items }
    : { isPinned: true, memoryKey };

/**
 * Pins a scroll area to one of its edges while the reader stays there: the area starts at the edge
 * before the first paint, holds there while its content or viewport resizes, and scrolls back there
 * smoothly when the list changes while pinned. A mount or a key change that restores a position
 * through {@link ScrollToEdgeTarget.memoryKey} starts at that position instead and does not pin.
 *
 * Apart from {@link ScrollToEdge.pin}, only the reader's own scrolling changes the pinning,
 * never a scroll the hook makes itself: scrolling away from the edge unpins the area, and scrolling
 * back within a few pixels of it pins the area again.
 *
 * A smooth scroll the hook makes counts as its own until `scrollend` arrives or
 * {@link OwnScrollTimeoutMs} passes, because a browser fires no `scrollend` for a scroll that moves
 * nothing, and some browsers fire none at all. A key press, touch or wheel on the area, or a
 * pointer press outside its viewport, ends that window early.
 *
 * The hold on the content ends at the user's first key press, pointer press, touch or wheel on the
 * area, at a change of the items, the edge or the memory key, or at unmount. It exists because the
 * content keeps growing after mount as fonts load and markup lays out, so a single scroll at mount,
 * or a smooth one that starts while the content grows, stops short of the final edge.
 *
 * The ref goes on the ScrollArea rather than on its viewport, because the viewport is the slot the
 * primitive renders inside and is not addressable from the outside.
 *
 * @template T The item the contents hold; only the list's identity is read.
 *
 * @param {readonly T[]} items
 *   The contents, whose change after the first scrolls a pinned area smoothly back to the edge.
 * @param {ScrollToEdgeTarget} target
 *   The edge to pin to, with the key that keeps a bottom-pinned area's position across a remount.
 *
 * @returns {ScrollToEdge}
 *   The ref to hand the ScrollArea, the means to pin the area again, and whether entries arrived
 *   while it was unpinned.
 */
export const useScrollToEdge = <T>(
  items: readonly T[],
  { edge, memoryKey }: ScrollToEdgeTarget,
): ScrollToEdge => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledRef = useRef<HandledScroll<T> | null>(null);
  const isUserScrollingRef = useRef(false);
  const bottomDistanceRef = useRef<null | number>(null);
  const ownScrollTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pinning, setPinning] = useState(() => openingPinningOf(items, memoryKey));
  if (pinning.memoryKey !== memoryKey) {
    setPinning(openingPinningOf(items, memoryKey));
  }
  const pin = useCallback(
    () => setPinning(current => ({ isPinned: true, memoryKey: current.memoryKey })),
    [],
  );
  const unpin = useEffectEvent(() =>
    setPinning(current =>
      current.isPinned
        ? { isPinned: false, memoryKey: current.memoryKey, unpinnedItems: items }
        : current,
    ),
  );

  useEffect(() => {
    const area = scrollRef.current;
    const viewport = area?.querySelector<HTMLElement>(ScrollAreaViewportSelector) ?? null;
    if (area === null || viewport === null) {
      return;
    }

    const endOwnScroll = (): void => {
      clearTimeout(ownScrollTimeoutRef.current);
      ownScrollTimeoutRef.current = undefined;
    };

    const arm = (event: Event): void => {
      isUserScrollingRef.current = true;
      if (
        event.type === 'pointerdown' &&
        event.target instanceof Node &&
        viewport.contains(event.target)
      ) {
        return;
      }
      endOwnScroll();
    };

    const follow = (): void => {
      bottomDistanceRef.current = Edges.bottom.distance(viewport);
      if (!isUserScrollingRef.current || ownScrollTimeoutRef.current !== undefined) {
        return;
      }
      if (Edges[edge].distance(viewport) <= EdgeSlackPx) {
        setPinning(current =>
          current.isPinned ? current : { isPinned: true, memoryKey: current.memoryKey },
        );
        return;
      }
      unpin();
    };

    for (const type of UserScrollEvents) {
      area.addEventListener(type, arm, { passive: true });
    }
    viewport.addEventListener('scroll', follow, { passive: true });
    viewport.addEventListener('scrollend', endOwnScroll, { passive: true });
    return () => {
      for (const type of UserScrollEvents) {
        area.removeEventListener(type, arm);
      }
      viewport.removeEventListener('scroll', follow);
      viewport.removeEventListener('scrollend', endOwnScroll);
      endOwnScroll();
    };
  }, [edge]);

  useLayoutEffect(() => {
    const area = scrollRef.current;
    const viewport = area?.querySelector<HTMLElement>(ScrollAreaViewportSelector) ?? null;
    if (area === null || viewport === null) {
      return;
    }
    const handled = handledRef.current?.memoryKey === memoryKey ? handledRef.current : null;
    if (handled === null) {
      handledRef.current = { items, memoryKey };
      const remembered = memoryKey === undefined ? null : recallScrollOffset(memoryKey);
      if (remembered !== null) {
        isUserScrollingRef.current = false;
        viewport.scrollTo({
          behavior: 'instant',
          top: viewport.scrollHeight - viewport.clientHeight - remembered,
        });
        return;
      }
    }
    if (!pinning.isPinned) {
      return;
    }
    handledRef.current = { items, memoryKey };
    isUserScrollingRef.current = false;
    const behavior = handled === null || handled.items === items ? 'instant' : 'smooth';
    clearTimeout(ownScrollTimeoutRef.current);
    ownScrollTimeoutRef.current = OwnScrollTimers[behavior](() => {
      ownScrollTimeoutRef.current = undefined;
    });
    viewport.scrollTo({ behavior, top: Edges[edge].offset(viewport) });
    return pinToEdge({ area, viewport }, edge, { behavior });
  }, [edge, items, memoryKey, pinning.isPinned]);

  useEffect(() => {
    const viewport = scrollRef.current?.querySelector<HTMLElement>(ScrollAreaViewportSelector);
    if (!pinning.isPinned || !viewport || typeof ResizeObserver === 'undefined') {
      return;
    }
    let isOpeningReportDue = true;
    const observer = new ResizeObserver(() => {
      if (isOpeningReportDue) {
        isOpeningReportDue = false;
        return;
      }
      viewport.scrollTo({ behavior: 'instant', top: Edges[edge].offset(viewport) });
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [edge, pinning.isPinned]);

  useLayoutEffect(() => {
    const viewport = scrollRef.current?.querySelector<HTMLElement>(ScrollAreaViewportSelector);
    bottomDistanceRef.current =
      viewport === null || viewport === undefined ? null : Edges.bottom.distance(viewport);
  });

  useLayoutEffect(() => {
    if (memoryKey === undefined) {
      return;
    }
    return () => {
      if (bottomDistanceRef.current !== null) {
        rememberScrollOffset(memoryKey, bottomDistanceRef.current);
      }
    };
  }, [memoryKey]);
  const hasNewItems = !pinning.isPinned && pinning.unpinnedItems !== items;
  return { hasNewItems, pin, scrollRef };
};
