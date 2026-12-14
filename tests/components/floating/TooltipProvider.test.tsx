import type { FC } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { SharedTooltipTrigger, TooltipProvider } from '../../../src/components/floating';

const NestedProviders: FC = () => (
  <TooltipProvider delayDuration={100}>
    <TooltipProvider delayDuration={500}>
      <SharedTooltipTrigger label='Save'>
        <button type='button'>Trigger</button>
      </SharedTooltipTrigger>
    </TooltipProvider>
  </TooltipProvider>
);

describe('TooltipProvider', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a label tooltip after the default delay when no delay is given', () => {
    vi.useFakeTimers();
    render(
      <TooltipProvider>
        <SharedTooltipTrigger label='Save'>
          <button type='button'>Trigger</button>
        </SharedTooltipTrigger>
      </TooltipProvider>,
    );
    fireEvent.pointerOver(screen.getByRole('button', { name: 'Trigger' }));
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });

  it('shows one label tooltip, on the outermost delay, under nested providers', () => {
    vi.useFakeTimers();
    render(<NestedProviders />);
    fireEvent.pointerOver(screen.getByRole('button', { name: 'Trigger' }));
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Save');
  });
});
