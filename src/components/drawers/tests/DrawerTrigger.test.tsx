import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerContent } from '../DrawerContent';
import { DrawerTitle } from '../DrawerTitle';
import { DrawerTrigger } from '../DrawerTrigger';

describe('DrawerTrigger', () => {
  it('opens the drawer it sits in', () => {
    render(
      <Drawer>
        <DrawerTrigger>Open suggestions</DrawerTrigger>
        <DrawerContent aria-describedby={undefined}>
          <DrawerTitle>Suggestions</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open suggestions' }));
    expect(screen.getByRole('dialog', { name: 'Suggestions' })).toBeInTheDocument();
  });

  it('marks itself as the drawer trigger', () => {
    render(
      <Drawer>
        <DrawerTrigger>Open suggestions</DrawerTrigger>
      </Drawer>,
    );
    expect(screen.getByRole('button', { name: 'Open suggestions' })).toHaveAttribute(
      'data-slot',
      'drawer-trigger',
    );
  });
});
