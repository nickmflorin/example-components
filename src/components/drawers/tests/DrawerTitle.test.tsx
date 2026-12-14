import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerContent } from '../DrawerContent';
import { DrawerTitle } from '../DrawerTitle';

describe('DrawerTitle', () => {
  it('names the drawer it titles', () => {
    render(
      <Drawer open>
        <DrawerContent aria-describedby={undefined}>
          <DrawerTitle>Suggestions</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Suggestions' })).toBeInTheDocument();
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(
      <Drawer open>
        <DrawerContent aria-describedby={undefined}>
          <DrawerTitle className='text-base'>Suggestions</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    const classes = screen.getByText('Suggestions').className.split(' ');
    expect(classes).toContain('text-base');
    expect(classes).not.toContain('text-[18px]');
  });
});
