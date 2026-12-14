import type { KeyboardEvent } from 'react';
import { useCallback } from 'react';

import { findShownTabElements } from '../geometry';

const MovementKeys = ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'End', 'Home'] as const;

type MovementKey = (typeof MovementKeys)[number];

const isMovementKey = (key: string): key is MovementKey =>
  MovementKeys.includes(key as MovementKey);

const VerticalMovementKeys = ['ArrowDown', 'ArrowUp'] as const satisfies readonly MovementKey[];

const isRailMovementKey = (key: string, rail: HTMLElement): key is MovementKey =>
  isMovementKey(key) &&
  (rail.getAttribute('aria-orientation') === 'vertical' ||
    !VerticalMovementKeys.includes(key as (typeof VerticalMovementKeys)[number]));

const MovementTargets: Record<MovementKey, (current: number, count: number) => number> = {
  ArrowDown: (current, count) => (current + 1) % count,
  ArrowLeft: (current, count) => (current - 1 + count) % count,
  ArrowRight: (current, count) => (current + 1) % count,
  ArrowUp: (current, count) => (current - 1 + count) % count,
  End: (_current, count) => count - 1,
  Home: () => 0,
};

/**
 * Defines the key that activates the focused tab in place of a click.
 *
 * Enter already activates both an anchor and a button natively. Space does not: a button activates
 * on the release rather than the press, and an anchor scrolls the page instead, so the press is
 * intercepted and turned into a click for both.
 */
const ActivationKey = ' ';

/**
 * Moves focus between tabs without selecting them, which is what the manual-activation tab pattern
 * requires.
 *
 * Automatic activation would navigate on every arrow press for the link-shaped tabs, so the arrows
 * move focus and {@link ActivationKey} or Enter commits it.
 */
export const useTabKeyboardNavigation = (): ((event: KeyboardEvent<HTMLElement>) => void) =>
  useCallback((event: KeyboardEvent<HTMLElement>) => {
    const tabs = findShownTabElements(event.currentTarget);
    const focused = tabs.find(tab => tab === document.activeElement);
    if (focused === undefined) {
      return;
    }
    if (event.key === ActivationKey) {
      event.preventDefault();
      focused.click();
      return;
    }
    if (!isRailMovementKey(event.key, event.currentTarget)) {
      return;
    }
    event.preventDefault();
    tabs[MovementTargets[event.key](tabs.indexOf(focused), tabs.length)].focus();
  }, []);
