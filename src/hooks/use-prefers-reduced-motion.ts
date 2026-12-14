import { useSyncExternalStore } from 'react';

const Query = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void): (() => void) => {
  const mql = window.matchMedia(Query);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};

/**
 * Returns whether the reader has asked their system for reduced motion.
 *
 * Reach for this only for motion JavaScript itself drives, such as a timer, an imperative animation
 * API or a decision about whether to attach an observer at all. Motion expressed in CSS is gated
 * with `motion-safe:` and `motion-reduce:`, which the browser evaluates at first paint, before
 * hydration and with scripting disabled, so a hook used there answers later and worse.
 *
 * The server snapshot is `false` rather than a read, because there is no system setting to consult
 * until there is a browser, so server markup and the hydration frame agree. A client-only mount
 * reads the true value on its first render, because it ships no server markup.
 */
export const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(Query).matches,
    () => false,
  );
