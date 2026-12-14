import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from '../../../../src/shadcn/popover';

describe('Popover', () => {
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

  it('renders trigger and open content', () => {
    render(
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid='content'>Popover content</PopoverContent>
      </Popover>,
    );
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByTestId('content')).toHaveAttribute('data-slot', 'popover-content');
  });

  it('renders the trigger with data-slot="popover-trigger"', () => {
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
      </Popover>,
    );
    expect(screen.getByText('Open')).toHaveAttribute('data-slot', 'popover-trigger');
  });

  it('renders an anchor with data-slot="popover-anchor"', () => {
    render(
      <Popover>
        <PopoverAnchor>Anchored</PopoverAnchor>
        <PopoverTrigger>Open</PopoverTrigger>
      </Popover>,
    );
    expect(screen.getByText('Anchored')).toHaveAttribute('data-slot', 'popover-anchor');
  });

  it('renders with custom align and sideOffset', () => {
    render(
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent align='start' data-testid='content' sideOffset={10}>
          Offset content
        </PopoverContent>
      </Popover>,
    );
    expect(screen.getByTestId('content')).toHaveAttribute('data-slot', 'popover-content');
  });

  it('applies additional className to the content', () => {
    render(
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent className='w-40' data-testid='content'>
          Content
        </PopoverContent>
      </Popover>,
    );
    expect(screen.getByTestId('content')).toHaveAttribute('data-slot', 'popover-content');
    expect(screen.getByTestId('content')).toHaveClass('w-40');
  });

  it('renders content only once the trigger has been clicked', () => {
    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Deferred content</PopoverContent>
      </Popover>,
    );
    expect(screen.queryByText('Deferred content')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Deferred content')).toBeInTheDocument();
  });
});
