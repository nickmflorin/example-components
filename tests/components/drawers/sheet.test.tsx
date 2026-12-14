import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../../src/shadcn/sheet';

describe('Sheet', () => {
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

  it('renders trigger and open content with header, title, description, footer', () => {
    render(
      <Sheet open>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Title</SheetTitle>
            <SheetDescription>Description</SheetDescription>
          </SheetHeader>
          Body content
          <SheetFooter>Footer</SheetFooter>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Body content')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
    expect(screen.getByText('Close')).toBeInTheDocument();
  });

  it('omits close button when showCloseButton is false', () => {
    render(
      <Sheet open>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent showCloseButton={false}>Content</SheetContent>
      </Sheet>,
    );
    expect(screen.queryByText('Close')).not.toBeInTheDocument();
  });

  it.each<[string, boolean, boolean]>([
    ['animates by default', true, true],
    ['withholds the animation when it is told to', false, false],
  ])('%s', (_label, isAnimated, isAnimatedExpected) => {
    expect.assertions(2);
    render(
      <Sheet open>
        <SheetContent data-testid='content' isAnimated={isAnimated}>
          Content
        </SheetContent>
      </Sheet>,
    );
    const { className } = screen.getByTestId('content');
    expect(className.includes('data-[state=closed]:animate-out')).toBe(isAnimatedExpected);
    expect(className.includes('data-[state=open]:animate-in')).toBe(isAnimatedExpected);
  });

  it(
    'withholds the classes rather than overriding them, because tailwind-merge has no conflict ' +
      'group for the plugin utility and would keep both',
    () => {
      expect.assertions(1);
      render(
        <Sheet open>
          <SheetContent data-testid='content' isAnimated={false}>
            Content
          </SheetContent>
        </Sheet>,
      );
      expect(screen.getByTestId('content').className).not.toContain('animate-');
    },
  );

  it('renders side variants: right, left, top, bottom', () => {
    const { rerender } = render(
      <Sheet open>
        <SheetContent side='right'>Right</SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('Right')).toBeInTheDocument();

    rerender(
      <Sheet open>
        <SheetContent side='left'>Left</SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('Left')).toBeInTheDocument();

    rerender(
      <Sheet open>
        <SheetContent side='top'>Top</SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('Top')).toBeInTheDocument();

    rerender(
      <Sheet open>
        <SheetContent side='bottom'>Bottom</SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('Bottom')).toBeInTheDocument();
  });

  it('closes when SheetClose is clicked', () => {
    const onOpenChange = vi.fn();
    render(
      <Sheet onOpenChange={onOpenChange} open>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetClose>Close button</SheetClose>
        </SheetContent>
      </Sheet>,
    );
    fireEvent.click(screen.getByText('Close button'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders sheet content when open', () => {
    const { rerender } = render(
      <Sheet>
        <SheetTrigger>Open Sheet</SheetTrigger>
        <SheetContent>
          <SheetTitle>Sheet Content</SheetTitle>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.queryByText('Sheet Content')).not.toBeInTheDocument();
    rerender(
      <Sheet open>
        <SheetTrigger>Open Sheet</SheetTrigger>
        <SheetContent>
          <SheetTitle>Sheet Content</SheetTitle>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByText('Sheet Content')).toBeInTheDocument();
  });
});
