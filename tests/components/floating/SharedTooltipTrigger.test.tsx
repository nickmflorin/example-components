import type { FC } from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import type { SharedTooltipTriggerProps } from '../../../src/components/floating';

import {
  SharedTooltipTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../src/components/floating';

type TestSharedTooltipTriggerProps = Omit<SharedTooltipTriggerProps, 'children'>;

const TestSharedTooltipTrigger: FC<TestSharedTooltipTriggerProps> = props => (
  <TooltipProvider delayDuration={300}>
    <div data-testid='scroller'>
      <SharedTooltipTrigger {...props}>
        <button type='button'>Trigger</button>
      </SharedTooltipTrigger>
      <SharedTooltipTrigger label='Second'>
        <button type='button'>Other</button>
      </SharedTooltipTrigger>
    </div>
  </TooltipProvider>
);

const trigger = (name: string): HTMLElement => screen.getByRole('button', { name });

const advance = (milliseconds: number): void => {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
};

describe('SharedTooltipTrigger', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('shows its label once the pointer has rested for the provider delay', () => {
    vi.useFakeTimers();
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.pointerOver(trigger('Trigger'));
    advance(299);
    expect(screen.queryByRole('tooltip')).toBeNull();
    advance(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });

  it('shows its label at once when its trigger takes keyboard focus', () => {
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });

  it('moves to a second trigger without a second delay, keeping one tooltip', () => {
    vi.useFakeTimers();
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.pointerOver(trigger('Trigger'));
    advance(300);
    fireEvent.pointerOut(trigger('Trigger'), { relatedTarget: trigger('Other') });
    fireEvent.pointerOver(trigger('Other'), { relatedTarget: trigger('Trigger') });
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Second');
  });

  it('renders no tooltip while every trigger is closed', () => {
    render(<TestSharedTooltipTrigger label='Save' />);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it.each<[string, () => void]>([
    ['Escape is pressed', () => fireEvent.keyDown(trigger('Trigger'), { key: 'Escape' })],
    ['its trigger is pressed', () => fireEvent.pointerDown(trigger('Trigger'))],
    [
      'a region holding its trigger scrolls',
      () => fireEvent.scroll(screen.getByTestId('scroller')),
    ],
  ])('closes when %s', (_label, close) => {
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    close();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('removes its content once it has closed, and opens again on the same trigger', () => {
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    fireEvent.pointerDown(trigger('Trigger'));
    expect(screen.queryByText('Save')).toBeNull();
    fireEvent.blur(trigger('Trigger'));
    fireEvent.focus(trigger('Trigger'));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });

  it('keeps its content through an exit animation, removes it when that ends, and reopens', () => {
    const computedStyleOf = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudoElement) =>
      element.getAttribute('data-slot') === 'tooltip-content'
        ? Object.defineProperty(computedStyleOf(element, pseudoElement), 'animationName', {
            value: element.getAttribute('data-state') === 'closed' ? 'exit' : 'enter',
          })
        : computedStyleOf(element, pseudoElement),
    );
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    fireEvent.pointerDown(trigger('Trigger'));
    expect(screen.getByRole('tooltip')).toHaveAttribute('data-state', 'closed');
    fireEvent.animationEnd(screen.getByRole('tooltip'), { animationName: 'exit' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.blur(trigger('Trigger'));
    fireEvent.focus(trigger('Trigger'));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });

  it('stays open when the animation of its opening ends', () => {
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    fireEvent.animationEnd(screen.getByRole('tooltip'));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });

  it('opens on a different trigger with that trigger label after a close', () => {
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    fireEvent.pointerDown(trigger('Trigger'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.focus(trigger('Other'));
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Second');
  });

  it('opens nothing for a touch', () => {
    vi.useFakeTimers();
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent(
      trigger('Trigger'),
      Object.assign(new MouseEvent('pointerover', { bubbles: true }), { pointerType: 'touch' }),
    );
    advance(300);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('stays open when focus moves to an element that is no tooltip trigger', () => {
    render(
      <TooltipProvider delayDuration={300}>
        <SharedTooltipTrigger label='Save'>
          <button type='button'>Trigger</button>
        </SharedTooltipTrigger>
        <input aria-label='Unrelated' />
      </TooltipProvider>,
    );
    fireEvent.focus(trigger('Trigger'));
    fireEvent.focusIn(screen.getByRole('textbox', { name: 'Unrelated' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });

  it('closes once its trigger is disabled while open', async () => {
    expect.hasAssertions();
    const { rerender } = render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    rerender(<TestSharedTooltipTrigger isDisabled label='Save' />);
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  });

  it('shows the new label when it changes while open', async () => {
    expect.hasAssertions();
    const { rerender } = render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    rerender(<TestSharedTooltipTrigger label='Saved' />);
    await waitFor(() => expect(screen.getByRole('tooltip')).toHaveTextContent('Saved'));
  });

  it('closes when a per-instance tooltip opens', () => {
    vi.useFakeTimers();
    render(
      <TooltipProvider delayDuration={300}>
        <SharedTooltipTrigger label='Save'>
          <button type='button'>Trigger</button>
        </SharedTooltipTrigger>
        <Tooltip>
          <TooltipTrigger>Rich</TooltipTrigger>
          <TooltipContent>Rich content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    fireEvent.focus(trigger('Trigger'));
    fireEvent.pointerMove(trigger('Rich'));
    advance(300);
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Rich content');
  });

  it('opens nothing while disabled', () => {
    vi.useFakeTimers();
    render(<TestSharedTooltipTrigger isDisabled label='Save' />);
    fireEvent.pointerOver(trigger('Trigger'));
    advance(300);
    fireEvent.focus(trigger('Trigger'));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('describes its trigger with the label where the label adds to its name', () => {
    render(<TestSharedTooltipTrigger isDescription label='Removes it for good' />);
    expect(trigger('Trigger')).toHaveAccessibleDescription('Removes it for good');
  });

  it('points its trigger at the open tooltip, and stops once it closes', () => {
    render(<TestSharedTooltipTrigger label='Save' />);
    fireEvent.focus(trigger('Trigger'));
    expect(trigger('Trigger')).toHaveAttribute('aria-describedby', screen.getByRole('tooltip').id);
    fireEvent.pointerDown(trigger('Trigger'));
    expect(trigger('Trigger')).not.toHaveAttribute('aria-describedby');
  });

  it('keeps the description a trigger already carries while its tooltip is open', () => {
    render(<TestSharedTooltipTrigger isDescription label='Removes it for good' />);
    const description = trigger('Trigger').getAttribute('aria-describedby');
    fireEvent.focus(trigger('Trigger'));
    expect(trigger('Trigger')).toHaveAttribute('aria-describedby', description);
    fireEvent.pointerDown(trigger('Trigger'));
    expect(trigger('Trigger')).toHaveAttribute('aria-describedby', description);
  });

  it('leaves its trigger without a description where the label repeats its name', () => {
    render(<TestSharedTooltipTrigger label='Trigger' />);
    expect(trigger('Trigger')).not.toHaveAttribute('aria-describedby');
  });
});
