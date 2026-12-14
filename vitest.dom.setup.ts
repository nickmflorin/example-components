import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

if (typeof window.AnimationEvent !== 'function') {
  window.AnimationEvent = class extends Event implements AnimationEvent {
    public readonly animationName: string;
    public readonly elapsedTime: number;
    public readonly pseudoElement: string;

    public constructor(type: string, init: AnimationEventInit = {}) {
      super(type, init);
      this.animationName = init.animationName ?? '';
      this.elapsedTime = init.elapsedTime ?? 0;
      this.pseudoElement = init.pseudoElement ?? '';
    }
  };
}

/**
 * Defines the Testing Library teardown that runs after each case.
 *
 * jsdom implements no `AnimationEvent`, and react-dom decides once, as it loads, to listen for
 * `webkitAnimationEnd` rather than `animationend` where that class is missing. Testing Library
 * loads react-dom, so the import waits until the class is defined: a static import would be hoisted
 * above the definition.
 */
const { cleanup } = await import('@testing-library/react');

afterEach(() => cleanup());

/* The package jsdom implements no `matchMedia`, so a component reading a media query throws on
   mount. The default answers "no match" for every query; a spec asserting on the matched branch
   stubs the global itself, which replaces this. */
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string): MediaQueryList =>
    Object.assign(new EventTarget(), {
      addListener: () => undefined,
      matches: false,
      media: query,
      onchange: null,
      removeListener: () => undefined,
    });
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    disconnect(): void {
      return undefined;
    }

    observe(): void {
      return undefined;
    }

    unobserve(): void {
      return undefined;
    }
  };
}
