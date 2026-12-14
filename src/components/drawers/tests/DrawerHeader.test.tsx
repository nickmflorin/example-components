import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DrawerHeader } from '../DrawerHeader';

describe('DrawerHeader', () => {
  it('stacks its children with the header padding and marks itself as the header', () => {
    render(<DrawerHeader data-testid='header'>Suggestions</DrawerHeader>);
    const header = screen.getByTestId('header');
    expect(header).toHaveClass('flex', 'flex-col', 'p-4');
    expect(header).toHaveAttribute('data-slot', 'drawer-header');
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(
      <DrawerHeader className='p-2' data-testid='header'>
        Suggestions
      </DrawerHeader>,
    );
    const classes = screen.getByTestId('header').className.split(' ');
    expect(classes).toContain('p-2');
    expect(classes).not.toContain('p-4');
  });
});
