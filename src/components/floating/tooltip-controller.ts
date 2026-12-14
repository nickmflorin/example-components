/**
 * Defines the data attributes through which an element declares itself a label tooltip's trigger.
 */
export const TooltipTriggerAttribute = {
  align: 'data-tooltip-align',
  label: 'data-tooltip-label',
  side: 'data-tooltip-side',
} as const;

const TooltipOpenEvent = 'tooltip.open';

/**
 * Defines the trigger a shared tooltip is open against.
 */
export interface TooltipTarget {
  readonly element: HTMLElement;
  readonly wasDelayed: boolean;
}

/**
 * Defines what {@link attachTooltipController} is given to track a window's triggers.
 */
export interface TooltipControllerOptions {
  readonly delayDuration: number;
  readonly onTargetChange: (target: null | TooltipTarget) => void;
  readonly skipDelayDuration: number;
  readonly view: typeof globalThis & Window;
}

/**
 * Defines the handle an {@link attachTooltipController} call returns to the owner of its tracking.
 */
export interface TooltipController {
  readonly detach: () => void;
  readonly dismiss: () => void;
}

const triggerOf = (target: EventTarget | null): HTMLElement | null =>
  target instanceof Element
    ? target.closest<HTMLElement>(`[${TooltipTriggerAttribute.label}]`)
    : null;

const isWithin = (element: HTMLElement, target: EventTarget | null): boolean =>
  target instanceof Node && element.contains(target);

const isLabelled = (element: HTMLElement): boolean =>
  element.isConnected && element.hasAttribute(TooltipTriggerAttribute.label);

/**
 * Tracks which labelled trigger in a window a shared tooltip shows against, from pointer and focus
 * alike, and reports each change through `onTargetChange` until the returned controller detaches.
 */
export const attachTooltipController = ({
  delayDuration,
  onTargetChange,
  skipDelayDuration,
  view,
}: TooltipControllerOptions): TooltipController => {
  let current: null | TooltipTarget = null;
  let pending: HTMLElement | null = null;
  let suppressed: HTMLElement | null = null;
  let observer: MutationObserver | null = null;
  let isSkippingDelay = false;
  let isAnnouncing = false;
  let openTimer: ReturnType<typeof view.setTimeout> | undefined;
  let skipTimer: ReturnType<typeof view.setTimeout> | undefined;

  const publish = (target: null | TooltipTarget): void => {
    current = target;
    onTargetChange(target);
  };

  const hide = (): void => {
    view.clearTimeout(openTimer);
    pending = null;
    if (current === null) {
      return;
    }
    observer?.disconnect();
    publish(null);
    view.clearTimeout(skipTimer);
    skipTimer = view.setTimeout(() => {
      isSkippingDelay = false;
    }, skipDelayDuration);
  };

  const refresh = (records: readonly MutationRecord[]): void => {
    /* istanbul ignore if -- unreachable by construction: `hide` disconnects the observer before it
       publishes null, and a disconnect discards the records still queued. The guard narrows
       `current` for the reads below. */
    if (current === null) {
      return;
    }
    if (!isLabelled(current.element)) {
      hide();
    } else if (records.some(record => record.target === current?.element)) {
      publish({ ...current });
    }
  };

  const show = (element: HTMLElement, wasDelayed: boolean): void => {
    view.clearTimeout(openTimer);
    view.clearTimeout(skipTimer);
    pending = null;
    isSkippingDelay = skipDelayDuration > 0;
    isAnnouncing = true;
    view.document.dispatchEvent(new view.CustomEvent(TooltipOpenEvent));
    isAnnouncing = false;
    observer ??= new view.MutationObserver(refresh);
    observer.disconnect();
    observer.observe(view.document.body, {
      attributeFilter: Object.values(TooltipTriggerAttribute),
      childList: true,
      subtree: true,
    });
    publish({ element, wasDelayed });
  };

  const enter = (element: HTMLElement): void => {
    if (element === current?.element || element === pending || element === suppressed) {
      return;
    }
    if (current !== null || isSkippingDelay) {
      show(element, false);
      return;
    }
    view.clearTimeout(openTimer);
    pending = element;
    openTimer = view.setTimeout(() => {
      if (isLabelled(element)) {
        show(element, true);
      } else {
        pending = null;
      }
    }, delayDuration);
  };

  const leave = (element: HTMLElement): void => {
    if (element === current?.element || element === pending) {
      hide();
    }
  };

  const release = (element: HTMLElement): void => {
    if (element === suppressed) {
      suppressed = null;
    }
  };

  const handlePointerOver = (event: PointerEvent): void => {
    const element = triggerOf(event.target);
    if (element !== null && event.pointerType !== 'touch') {
      enter(element);
    }
  };

  const handlePointerOut = (event: PointerEvent): void => {
    const element = triggerOf(event.target);
    if (element === null || isWithin(element, event.relatedTarget)) {
      return;
    }
    release(element);
    if (triggerOf(event.relatedTarget) === null) {
      leave(element);
    }
  };

  const handleFocusIn = (event: FocusEvent): void => {
    const element = triggerOf(event.target);
    if (element !== null && element !== suppressed && element !== current?.element) {
      show(element, false);
    }
  };

  const handleFocusOut = (event: FocusEvent): void => {
    const element = triggerOf(event.target);
    if (element === null || isWithin(element, event.relatedTarget)) {
      return;
    }
    release(element);
    leave(element);
  };

  const handlePress = (event: Event): void => {
    const element = triggerOf(event.target);
    if (element !== null) {
      suppressed = element;
      leave(element);
    }
  };

  const handleScroll = (event: Event): void => {
    if (
      current !== null &&
      event.target instanceof Node &&
      event.target.contains(current.element)
    ) {
      hide();
    }
  };

  const handleOtherOpen = (): void => {
    if (!isAnnouncing) {
      hide();
    }
  };

  view.document.addEventListener('pointerover', handlePointerOver, true);
  view.document.addEventListener('pointerout', handlePointerOut, true);
  view.document.addEventListener('focusin', handleFocusIn, true);
  view.document.addEventListener('focusout', handleFocusOut, true);
  view.document.addEventListener('pointerdown', handlePress, true);
  view.document.addEventListener('click', handlePress, true);
  view.document.addEventListener(TooltipOpenEvent, handleOtherOpen);
  view.addEventListener('scroll', handleScroll, true);
  return {
    detach: () => {
      view.clearTimeout(openTimer);
      view.clearTimeout(skipTimer);
      observer?.disconnect();
      view.document.removeEventListener('pointerover', handlePointerOver, true);
      view.document.removeEventListener('pointerout', handlePointerOut, true);
      view.document.removeEventListener('focusin', handleFocusIn, true);
      view.document.removeEventListener('focusout', handleFocusOut, true);
      view.document.removeEventListener('pointerdown', handlePress, true);
      view.document.removeEventListener('click', handlePress, true);
      view.document.removeEventListener(TooltipOpenEvent, handleOtherOpen);
      view.removeEventListener('scroll', handleScroll, true);
    },
    dismiss: () => {
      suppressed = current?.element ?? null;
      hide();
    },
  };
};
