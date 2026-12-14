import type { FC } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { Tooltip as TooltipPrimitive } from 'radix-ui';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { TooltipProps } from '../../../src/components/floating';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../src/components/floating';

const TestTooltip: FC<TooltipProps> = props => (
  <TooltipProvider>
    <Tooltip {...props}>
      <TooltipTrigger>Focus me</TooltipTrigger>
      <TooltipContent>Tooltip appears</TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

describe('Tooltip', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders trigger and content', () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Hover me</TooltipTrigger>
          <TooltipContent data-testid='tooltip-content'>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(screen.getByText('Hover me')).toBeInTheDocument();
    expect(screen.getByTestId('tooltip-content')).toHaveAttribute('data-slot', 'tooltip-content');
  });

  it('renders with custom delayDuration', () => {
    render(
      <TooltipProvider delayDuration={500}>
        <Tooltip open>
          <TooltipTrigger>Btn</TooltipTrigger>
          <TooltipContent data-testid='tooltip-content'>Content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(screen.getByTestId('tooltip-content')).toHaveAttribute('data-slot', 'tooltip-content');
  });

  it('renders with custom sideOffset', () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Offset</TooltipTrigger>
          <TooltipContent data-testid='tooltip-content' sideOffset={10}>
            Offset content
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(screen.getByTestId('tooltip-content')).toHaveAttribute('data-slot', 'tooltip-content');
  });

  it('shows tooltip when trigger receives focus', () => {
    const onOpenChange = vi.fn();
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip onOpenChange={onOpenChange}>
          <TooltipTrigger>Focus me</TooltipTrigger>
          <TooltipContent>Tooltip appears</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const trigger = screen.getByText('Focus me');
    fireEvent.pointerEnter(trigger);
    fireEvent.focus(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('opens nothing and reports nothing while disabled', () => {
    const onOpenChange = vi.fn();
    render(<TestTooltip isDisabled onOpenChange={onOpenChange} />);
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('stays closed once re-enabled, when the trigger was reached while disabled', () => {
    const { rerender } = render(<TestTooltip isDisabled />);
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    rerender(<TestTooltip />);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('ignores a hover begun while disabled once re-enabled before its delay ends', () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();

    const tooltip = (isDisabled: boolean) => (
      <TooltipProvider>
        <Tooltip delayDuration={500} isDisabled={isDisabled} onOpenChange={onOpenChange}>
          <TooltipTrigger>Focus me</TooltipTrigger>
          <TooltipContent>Tooltip appears</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );

    const { rerender } = render(tooltip(true));
    fireEvent.pointerMove(screen.getByRole('button', { name: 'Focus me' }));
    vi.advanceTimersByTime(200);
    rerender(tooltip(false));
    vi.advanceTimersByTime(400);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('closes an open tooltip when disabled, and keeps it closed once re-enabled', () => {
    const { rerender } = render(<TestTooltip />);
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Tooltip appears');
    rerender(<TestTooltip isDisabled />);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    rerender(<TestTooltip />);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('leaves the next tooltip its delay after a disabled one is hovered', () => {
    vi.useFakeTimers();
    render(
      <TooltipProvider delayDuration={500}>
        <Tooltip isDisabled>
          <TooltipTrigger>Disabled</TooltipTrigger>
          <TooltipContent>Never shown</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger>Enabled</TooltipTrigger>
          <TooltipContent>Shown late</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    fireEvent.pointerMove(screen.getByRole('button', { name: 'Disabled' }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    fireEvent.pointerLeave(screen.getByRole('button', { name: 'Disabled' }));
    fireEvent.pointerMove(screen.getByRole('button', { name: 'Enabled' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Shown late');
    vi.useRealTimers();
  });

  it('reports a close to its onOpenChange once the trigger loses focus', () => {
    const onOpenChange = vi.fn();
    render(<TestTooltip onOpenChange={onOpenChange} />);
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    fireEvent.blur(screen.getByRole('button', { name: 'Focus me' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('holds back an open for the default delay of being re-enabled outside a provider', () => {
    vi.useFakeTimers();

    const tooltip = (isDisabled: boolean) => (
      <TooltipPrimitive.TooltipProvider delayDuration={0}>
        <Tooltip isDisabled={isDisabled}>
          <TooltipTrigger>Focus me</TooltipTrigger>
          <TooltipContent>Tooltip appears</TooltipContent>
        </Tooltip>
      </TooltipPrimitive.TooltipProvider>
    );

    const { rerender } = render(tooltip(true));
    rerender(tooltip(false));
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    fireEvent.blur(screen.getByRole('button', { name: 'Focus me' }));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Tooltip appears');
    vi.useRealTimers();
  });

  it('opens its trigger on focus when it sits in a tooltip that never refuses an open', () => {
    const onOpenChange = vi.fn();
    render(
      <TooltipPrimitive.TooltipProvider delayDuration={0}>
        <TooltipPrimitive.Root onOpenChange={onOpenChange}>
          <TooltipTrigger>Focus me</TooltipTrigger>
          <TooltipContent>Tooltip appears</TooltipContent>
        </TooltipPrimitive.Root>
      </TooltipPrimitive.TooltipProvider>,
    );
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('reports nothing for an open a trigger that never consults it requests while disabled', () => {
    const onOpenChange = vi.fn();
    render(
      <TooltipProvider>
        <Tooltip isDisabled onOpenChange={onOpenChange}>
          <TooltipPrimitive.Trigger>Focus me</TooltipPrimitive.Trigger>
          <TooltipContent>Tooltip appears</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("holds back an open within the provider's delay of being re-enabled", () => {
    const onOpenChange = vi.fn();

    const tooltip = (isDisabled: boolean) => (
      <TooltipProvider delayDuration={500}>
        <Tooltip isDisabled={isDisabled} onOpenChange={onOpenChange}>
          <TooltipTrigger>Focus me</TooltipTrigger>
          <TooltipContent>Tooltip appears</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger>Other</TooltipTrigger>
          <TooltipContent>Shown late</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );

    const { rerender } = render(tooltip(true));
    rerender(tooltip(false));
    fireEvent.focus(screen.getByRole('button', { name: 'Focus me' }));
    fireEvent.blur(screen.getByRole('button', { name: 'Focus me' }));
    vi.useFakeTimers();
    fireEvent.pointerMove(screen.getByRole('button', { name: 'Other' }));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Shown late');
    vi.useRealTimers();
  });
});
