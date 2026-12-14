import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ScrollArea, ScrollBar } from '../../../src/shadcn/scroll-area';

describe('ScrollArea', () => {
  it('renders its children', () => {
    render(<ScrollArea>Scroll content</ScrollArea>);
    expect(screen.getByText('Scroll content')).toBeInTheDocument();
  });

  it('has data-slot="scroll-area" on the root', () => {
    render(<ScrollArea data-testid='scroll-area'>content</ScrollArea>);
    expect(screen.getByTestId('scroll-area')).toHaveAttribute('data-slot', 'scroll-area');
  });

  it('applies additional className to the root', () => {
    render(
      <ScrollArea className='custom-scroll' data-testid='scroll-area'>
        content
      </ScrollArea>,
    );
    expect(screen.getByTestId('scroll-area')).toHaveClass('custom-scroll');
  });

  it('renders multiple children', () => {
    render(
      <ScrollArea>
        <p>Item 1</p>
        <p>Item 2</p>
      </ScrollArea>,
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('renders a viewport element inside', () => {
    const { container } = render(<ScrollArea>content</ScrollArea>);
    expect(container.querySelector('[data-slot="scroll-area-viewport"]')).toBeInTheDocument();
  });
});

/* In jsdom, Radix does not inject scrollbar DOM nodes unless overflow occurs, so the tests cover
   only that nothing throws and the exported component identity. */
describe('ScrollBar', () => {
  it('renders without error inside a ScrollArea with vertical orientation', () => {
    expect(() => {
      render(
        <ScrollArea>
          <ScrollBar orientation='vertical' />
          content
        </ScrollArea>,
      );
    }).not.toThrow();
  });

  it('renders without error inside a ScrollArea with default orientation', () => {
    expect(() => {
      render(
        <ScrollArea>
          <ScrollBar />
          content
        </ScrollArea>,
      );
    }).not.toThrow();
  });

  it('renders without error inside a ScrollArea with horizontal orientation', () => {
    expect(() => {
      render(
        <ScrollArea>
          <ScrollBar orientation='horizontal' />
          content
        </ScrollArea>,
      );
    }).not.toThrow();
  });
});
