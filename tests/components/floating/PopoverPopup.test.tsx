import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { PopoverPopupProps } from '../../../src/components/floating/PopoverPopup';

import { Popover } from '../../../src/components/floating/Popover';
import { PopoverPopup } from '../../../src/components/floating/PopoverPopup';
import { PopoverTrigger } from '../../../src/components/floating/PopoverTrigger';
import { FloatingAlign, FloatingSide } from '../../../src/components/floating/types';

const OpenPopover = (props: Omit<PopoverPopupProps, 'children'>) => (
  <Popover isDefaultOpen>
    <PopoverTrigger>Open</PopoverTrigger>
    <PopoverPopup data-testid='popup' {...props}>
      Popup body
    </PopoverPopup>
  </Popover>
);

describe('PopoverPopup', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('opens at the start edge beneath its trigger by default', () => {
    render(<OpenPopover />);
    expect(screen.getByTestId('popup')).toHaveAttribute('data-side', 'bottom');
    expect(screen.getByTestId('popup')).toHaveAttribute('data-align', 'start');
  });

  it('takes the trigger width by default', () => {
    render(<OpenPopover />);
    expect(screen.getByTestId('popup')).toHaveClass('w-(--anchor-width)');
  });

  it('applies a content width', () => {
    render(<OpenPopover width='content' />);
    expect(screen.getByTestId('popup')).toHaveClass('w-max');
  });

  it('aligns to the end edge when asked', () => {
    render(<OpenPopover align={FloatingAlign.End} />);
    expect(screen.getByTestId('popup')).toHaveAttribute('data-align', 'end');
  });

  it('places itself on the side it is given', () => {
    render(<OpenPopover side={FloatingSide.Right} />);
    expect(screen.getByTestId('popup')).toHaveAttribute('data-side', 'right');
  });
});
