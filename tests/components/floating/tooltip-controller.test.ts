import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  TooltipController,
  TooltipTarget,
} from '../../../src/components/floating/tooltip-controller';
import type { Mock } from 'vitest';

import {
  attachTooltipController,
  TooltipTriggerAttribute,
} from '../../../src/components/floating/tooltip-controller';

const DelayDuration = 300;
const SkipDelayDuration = 200;

const createTrigger = (label: string): HTMLElement => {
  const element = document.createElement('button');
  element.setAttribute(TooltipTriggerAttribute.label, label);
  document.body.append(element);
  return element;
};

const pointerOver = (element: HTMLElement): void => {
  fireEvent(
    element,
    Object.assign(new MouseEvent('pointerover', { bubbles: true }), { pointerType: 'mouse' }),
  );
};

const pointerOut = (element: HTMLElement, relatedTarget: HTMLElement | null = null): void => {
  fireEvent(element, new MouseEvent('pointerout', { bubbles: true, relatedTarget }));
};

const advance = (milliseconds: number): void => {
  vi.advanceTimersByTime(milliseconds);
};

const flushMutations = async (): Promise<void> => {
  await Promise.resolve();
};

describe('attachTooltipController', () => {
  let controller: TooltipController;
  let onTargetChange: Mock<(target: null | TooltipTarget) => void>;

  beforeEach(() => {
    vi.useFakeTimers();
    onTargetChange = vi.fn<(target: null | TooltipTarget) => void>();
    controller = attachTooltipController({
      delayDuration: DelayDuration,
      onTargetChange,
      skipDelayDuration: SkipDelayDuration,
      view: window,
    });
  });

  afterEach(() => {
    controller.detach();
    document.body.replaceChildren();
    vi.useRealTimers();
  });

  it('reports a trigger once the pointer has rested for the delay, marked as delayed', () => {
    const trigger = createTrigger('Save');
    pointerOver(trigger);
    advance(DelayDuration - 1);
    expect(onTargetChange).not.toHaveBeenCalled();
    advance(1);
    expect(onTargetChange).toHaveBeenCalledWith({ element: trigger, wasDelayed: true });
  });

  it('keeps the delay running when the pointer re-enters the trigger it waits on', () => {
    const trigger = createTrigger('Save');
    pointerOver(trigger);
    advance(200);
    pointerOver(trigger);
    advance(100);
    expect(onTargetChange).toHaveBeenCalledWith({ element: trigger, wasDelayed: true });
  });

  it('opens nothing where the trigger lost its label during the delay', () => {
    const trigger = createTrigger('Save');
    pointerOver(trigger);
    trigger.removeAttribute(TooltipTriggerAttribute.label);
    advance(DelayDuration);
    expect(onTargetChange).not.toHaveBeenCalled();
  });

  it('opens after the delay once a label removed mid-delay is restored', () => {
    const trigger = createTrigger('Save');
    pointerOver(trigger);
    trigger.removeAttribute(TooltipTriggerAttribute.label);
    advance(DelayDuration);
    trigger.setAttribute(TooltipTriggerAttribute.label, 'Save');
    pointerOver(trigger);
    advance(DelayDuration - 1);
    expect(onTargetChange).not.toHaveBeenCalled();
    advance(1);
    expect(onTargetChange).toHaveBeenCalledWith({ element: trigger, wasDelayed: true });
  });

  it('opens the next trigger at once within the skip window, and after the delay past it', () => {
    const first = createTrigger('First');
    const second = createTrigger('Second');
    pointerOver(first);
    advance(DelayDuration);
    pointerOut(first);
    expect(onTargetChange).toHaveBeenLastCalledWith(null);
    pointerOver(second);
    expect(onTargetChange).toHaveBeenLastCalledWith({ element: second, wasDelayed: false });
    pointerOut(second);
    advance(SkipDelayDuration);
    onTargetChange.mockClear();
    pointerOver(first);
    expect(onTargetChange).not.toHaveBeenCalled();
    advance(DelayDuration);
    expect(onTargetChange).toHaveBeenCalledWith({ element: first, wasDelayed: true });
  });

  it('moves straight to a second trigger without closing in between', () => {
    const first = createTrigger('First');
    const second = createTrigger('Second');
    pointerOver(first);
    advance(DelayDuration);
    pointerOut(first, second);
    pointerOver(second);
    expect(onTargetChange).not.toHaveBeenCalledWith(null);
    expect(onTargetChange).toHaveBeenLastCalledWith({ element: second, wasDelayed: false });
  });

  it('keeps a trigger closed after it is pressed, until the pointer leaves it', () => {
    const trigger = createTrigger('Save');
    pointerOver(trigger);
    advance(DelayDuration);
    fireEvent.pointerDown(trigger);
    expect(onTargetChange).toHaveBeenLastCalledWith(null);
    onTargetChange.mockClear();
    pointerOver(trigger);
    advance(DelayDuration);
    expect(onTargetChange).not.toHaveBeenCalled();
    pointerOut(trigger);
    pointerOver(trigger);
    advance(DelayDuration);
    expect(onTargetChange).toHaveBeenCalledWith({ element: trigger, wasDelayed: true });
  });

  it('keeps a pressed trigger closed against focus, until focus leaves it', () => {
    const trigger = createTrigger('Save');
    fireEvent.focusIn(trigger);
    fireEvent.click(trigger);
    onTargetChange.mockClear();
    fireEvent.focusIn(trigger);
    expect(onTargetChange).not.toHaveBeenCalled();
    fireEvent.focusOut(trigger);
    fireEvent.focusIn(trigger);
    expect(onTargetChange).toHaveBeenCalledWith({ element: trigger, wasDelayed: false });
  });

  it('reports nothing new when focus lands on the trigger already open', () => {
    const trigger = createTrigger('Save');
    fireEvent.focusIn(trigger);
    fireEvent.focusIn(trigger);
    expect(onTargetChange).toHaveBeenCalledTimes(1);
  });

  it('stays open while the pointer or focus moves within its trigger', () => {
    const trigger = createTrigger('Save');
    const child = document.createElement('span');
    trigger.append(child);
    fireEvent.focusIn(trigger);
    pointerOut(trigger, child);
    fireEvent.focusOut(trigger, { relatedTarget: child });
    expect(onTargetChange).toHaveBeenCalledTimes(1);
  });

  it('closes when focus leaves its trigger', () => {
    const trigger = createTrigger('Save');
    fireEvent.focusIn(trigger);
    fireEvent.focusOut(trigger);
    expect(onTargetChange).toHaveBeenLastCalledWith(null);
  });

  it('closes when its trigger loses its label', async () => {
    expect.hasAssertions();
    const trigger = createTrigger('Save');
    fireEvent.focusIn(trigger);
    trigger.removeAttribute(TooltipTriggerAttribute.label);
    await flushMutations();
    expect(onTargetChange).toHaveBeenLastCalledWith(null);
  });

  it('reports its trigger again when its own label changes, not another trigger', async () => {
    expect.hasAssertions();
    const trigger = createTrigger('Save');
    const other = createTrigger('Other');
    fireEvent.focusIn(trigger);
    other.setAttribute(TooltipTriggerAttribute.label, 'Changed');
    await flushMutations();
    expect(onTargetChange).toHaveBeenCalledTimes(1);
    trigger.setAttribute(TooltipTriggerAttribute.label, 'Saved');
    await flushMutations();
    expect(onTargetChange).toHaveBeenCalledTimes(2);
    expect(onTargetChange).toHaveBeenLastCalledWith({ element: trigger, wasDelayed: false });
  });

  it('closes when a region holding its trigger scrolls, not when another region does', () => {
    const trigger = createTrigger('Save');
    const region = document.createElement('div');
    const unrelated = document.createElement('div');
    document.body.append(region, unrelated);
    region.append(trigger);
    fireEvent.focusIn(trigger);
    fireEvent.scroll(unrelated);
    expect(onTargetChange).toHaveBeenCalledTimes(1);
    fireEvent.scroll(region);
    expect(onTargetChange).toHaveBeenLastCalledWith(null);
  });

  it('closes when another tooltip announces that it opened', () => {
    const trigger = createTrigger('Save');
    fireEvent.focusIn(trigger);
    document.dispatchEvent(new CustomEvent('tooltip.open'));
    expect(onTargetChange).toHaveBeenLastCalledWith(null);
  });

  it('closes and holds its trigger closed when dismissed', () => {
    const trigger = createTrigger('Save');
    fireEvent.focusIn(trigger);
    controller.dismiss();
    expect(onTargetChange).toHaveBeenLastCalledWith(null);
    onTargetChange.mockClear();
    pointerOver(trigger);
    advance(DelayDuration);
    expect(onTargetChange).not.toHaveBeenCalled();
  });

  it('suppresses no trigger when dismissed with no tooltip open', () => {
    const trigger = createTrigger('Save');
    controller.dismiss();
    pointerOver(trigger);
    advance(DelayDuration);
    expect(onTargetChange).toHaveBeenCalledWith({ element: trigger, wasDelayed: true });
  });

  it('tracks nothing once detached', () => {
    const trigger = createTrigger('Save');
    pointerOver(trigger);
    controller.detach();
    advance(DelayDuration);
    fireEvent.focusIn(trigger);
    expect(onTargetChange).not.toHaveBeenCalled();
  });
});
