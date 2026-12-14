interface TabBox {
  readonly left: number;
  readonly width: number;
}

/**
 * Defines the box each tab reports from the stubbed layout, keyed by the tab's value.
 *
 * The jsdom environment performs no layout, so every offset reads as zero unless it is stubbed.
 * Keying on the value rather than the element lets a case describe the rail it wants without
 * holding references to nodes that have not rendered yet.
 */
export const TabLayout = new Map<string | undefined, TabBox>();

export const stubTabLayout = (): void => {
  Object.defineProperties(HTMLElement.prototype, {
    offsetHeight: { configurable: true, get: () => 32 },
    offsetLeft: {
      configurable: true,
      get(this: HTMLElement) {
        return TabLayout.get(this.dataset.value)?.left ?? 0;
      },
    },
    offsetTop: { configurable: true, get: () => 4 },
    offsetWidth: {
      configurable: true,
      get(this: HTMLElement) {
        return TabLayout.get(this.dataset.value)?.width ?? 0;
      },
    },
  });
};

const resizeCallbacks = new Set<() => void>();

/**
 * Stands in for the ResizeObserver jsdom does not implement, recording its callbacks so a case can
 * fire them.
 */
class StubResizeObserver {
  private readonly callback: () => void;

  constructor(callback: () => void) {
    this.callback = callback;
    resizeCallbacks.add(callback);
  }

  disconnect(): void {
    resizeCallbacks.delete(this.callback);
  }

  observe(): void {
    return undefined;
  }
}

export const stubResizeObserver = (): void => {
  resizeCallbacks.clear();
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: StubResizeObserver,
    writable: true,
  });
};

/**
 * Reports a resize to every observer currently connected, which is what a rail whose box changed
 * looks like from inside the hook.
 */
export const fireResize = (): void => {
  resizeCallbacks.forEach(callback => callback());
};
