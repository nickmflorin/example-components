import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DrawerFooter } from '../DrawerFooter';

describe('DrawerFooter', () => {
  it('pushes itself to the foot of the drawer and marks itself as the footer', () => {
    render(<DrawerFooter data-testid='footer'>Not now</DrawerFooter>);
    const footer = screen.getByTestId('footer');
    expect(footer).toHaveClass('mt-auto', 'flex', 'flex-col', 'p-4');
    expect(footer).toHaveAttribute('data-slot', 'drawer-footer');
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(
      <DrawerFooter className='p-2' data-testid='footer'>
        Not now
      </DrawerFooter>,
    );
    const classes = screen.getByTestId('footer').className.split(' ');
    expect(classes).toContain('p-2');
    expect(classes).not.toContain('p-4');
  });
});
