import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TabIndicator } from '../TabIndicator';

const Placement = { height: 32, left: 120, top: 4, width: 96 };

const SlideTransitionClasses = [
  'motion-safe:transition-[left,top,width]',
  'motion-safe:duration-[360ms]',
  'motion-safe:ease-(--ease-standard)',
];

const readIndicator = (): HTMLElement => screen.getByRole('presentation', { hidden: true });

describe('TabIndicator', () => {
  it('positions itself over the measured box and stays out of the accessibility tree', () => {
    render(<TabIndicator placement={{ ...Placement, isSliding: false }} />);
    expect(readIndicator()).toHaveAttribute('aria-hidden', 'true');
    expect(readIndicator()).toHaveStyle({
      height: '32px',
      left: '120px',
      top: '4px',
      width: '96px',
    });
  });

  it('is the shared selected surface, marked as the tab indicator', () => {
    render(<TabIndicator placement={{ ...Placement, isSliding: false }} />);
    expect(readIndicator()).toHaveAttribute('data-slot', 'tab-indicator');
    expect(readIndicator()).toHaveClass(
      'bg-surface-raised-border',
      'border',
      'border-transparent',
      'rounded-[7px]',
      'pointer-events-none',
      'absolute',
    );
  });

  it('wears the gold edge only when it is outlined', () => {
    render(<TabIndicator isOutlined placement={{ ...Placement, isSliding: false }} />);
    expect(readIndicator()).toHaveClass('border-primary');
  });

  it('travels between the two tabs when the move is a slide, and only under motion-safe', () => {
    render(<TabIndicator placement={{ ...Placement, isSliding: true }} />);
    expect(readIndicator()).toHaveClass(...SlideTransitionClasses);
  });

  it('jumps straight to the new tab when the move is not a slide', () => {
    render(<TabIndicator placement={{ ...Placement, isSliding: false }} />);
    expect(readIndicator()).not.toHaveClass(...SlideTransitionClasses);
  });
});
