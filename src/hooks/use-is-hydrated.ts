import { useSyncExternalStore } from 'react';

const unsubscribe = (): void => undefined;
const subscribe = (): (() => void) => unsubscribe;

const clientSnapshot = (): true => true;
const serverSnapshot = (): false => false;

/**
 * Reports whether the client is running.
 *
 * The value is `false` on the server and throughout hydration, and `true` from the render
 * immediately after, which is exactly the point at which a browser-only module may be touched.
 * React Router replaces `.client` modules with an empty module on the server, so anything that
 * imports one, statically or dynamically, must wait for this to flip.
 *
 * The hook uses `useSyncExternalStore` rather than the `useState(false)` + mount-effect idiom, for
 * one reason that matters: a component mounted after hydration reads `true` on its very first
 * render. The effect version restarts at `false` on every mount, so anything remounted on a key
 * (the onboarding chapter view remounts its session per room) would flash its fallback for a frame
 * each time, having already loaded everything it was waiting for.
 *
 * The value is deliberately not a loading state: it says the client is running, not that whatever
 * it gates has finished loading or connecting. A caller that wants a spinner while a chunk
 * downloads wants `Suspense` on top of this, not this on its own.
 */
export const useIsHydrated = (): boolean =>
  useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
