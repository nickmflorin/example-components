import { useEffect, useEffectEvent, useRef, useState } from 'react';

import type { TabIndicatorPlacement } from '../geometry';

import {
  findShownTabElements,
  findTabElements,
  indexOfTabValue,
  isSlideWithinDistance,
  measureTab,
} from '../geometry';

interface UseTabIndicatorParameters {
  readonly activeValue: null | string;
  readonly isReady: boolean;
  readonly isSlideAnimationDisabled: boolean;
  readonly list: HTMLElement | null;
  readonly maxSlideAnimationDistance: number;
}

/**
 * Measures the active tab so the indicator can be positioned over it, and decides whether the move
 * animates.
 *
 * A {@link ResizeObserver} is what repeats the measurement, because the rail's geometry changes for
 * reasons a window resize never reports: a sidebar collapsing beside it, a locale switch widening a
 * label, a count reaching two digits, a font resolving after first paint. Watching the boxes
 * themselves covers all of them, and stays quiet for a window resize that leaves the rail alone.
 *
 * The indicator waits for the rail's first resolved layout, because a measurement taken while the
 * rail still lays out from estimates draws the active tab at a width the fit then shrinks, so the
 * border visibly deflates on every remount.
 *
 * A rail that has turned the indicator off measures nothing and observes nothing: the observer is
 * the one part of a rail with a standing cost, so it is never built rather than built and ignored.
 */
export const useTabIndicator = ({
  activeValue,
  isReady,
  isSlideAnimationDisabled,
  list,
  maxSlideAnimationDistance,
}: UseTabIndicatorParameters): null | TabIndicatorPlacement => {
  const [placement, setPlacement] = useState<null | TabIndicatorPlacement>(null);
  const [isSettled, setIsSettled] = useState(false);
  const previousValueRef = useRef<null | string>(null);
  if (isReady && !isSettled) {
    setIsSettled(true);
  }

  /**
   * Measures the rail as it stands right now.
   *
   * An Effect Event rather than a plain closure, so that the observer below reads the current
   * active tab and slide distance without listing either as a dependency. A closure would capture
   * the render it was created in, which is what would force the observer to be disconnected and
   * rebuilt whenever either changed.
   */
  const measure = useEffectEvent(() => {
    if (list === null) {
      return;
    }
    const tabs = findShownTabElements(list);
    const activeTab = tabs.find(tab => tab.dataset.value === activeValue);
    if (activeTab === undefined) {
      setPlacement(null);
      return;
    }
    const fromIndex = indexOfTabValue(tabs, previousValueRef.current);
    previousValueRef.current = activeValue;
    setPlacement({
      ...measureTab(activeTab),
      isSliding: isSlideWithinDistance({
        fromIndex,
        maxDistance: maxSlideAnimationDistance,
        toIndex: tabs.indexOf(activeTab),
      }),
    });
  });

  useEffect(() => {
    if (isSlideAnimationDisabled || !isSettled) {
      return;
    }
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- A tab's box is a property of the
       committed DOM, so it can only be read after the commit and can only reach the render that
       positions the indicator through state. The rule cannot separate that from the derived-state
       sync it exists to catch. */
    measure();
  }, [activeValue, isSettled, isSlideAnimationDisabled, list]);

  useEffect(() => {
    if (isSlideAnimationDisabled || !isSettled || list === null) {
      return;
    }
    const observer = new ResizeObserver(() => measure());
    observer.observe(list);
    findTabElements(list).forEach(tab => observer.observe(tab));
    return () => observer.disconnect();
  }, [isSettled, isSlideAnimationDisabled, list]);
  return isSlideAnimationDisabled || !isSettled ? null : placement;
};
