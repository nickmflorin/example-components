import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerOverlay } from '../DrawerOverlay';
import { DrawerPortal } from '../DrawerPortal';

describe('DrawerOverlay', () => {
  it('dims the page behind an open drawer and marks itself as the overlay', () => {
    render(
      <Drawer open>
        <DrawerPortal>
          <DrawerOverlay data-testid='overlay' />
        </DrawerPortal>
      </Drawer>,
    );
    const overlay = screen.getByTestId('overlay');
    expect(overlay).toHaveClass('fixed', 'inset-0', 'bg-black/50');
    expect(overlay).toHaveAttribute('data-slot', 'drawer-overlay');
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(
      <Drawer open>
        <DrawerPortal>
          <DrawerOverlay className='bg-black/80' data-testid='overlay' />
        </DrawerPortal>
      </Drawer>,
    );
    const classes = screen.getByTestId('overlay').className.split(' ');
    expect(classes).toContain('bg-black/80');
    expect(classes).not.toContain('bg-black/50');
  });
});
