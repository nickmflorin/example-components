import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerClose } from '../DrawerClose';
import { DrawerContent } from '../DrawerContent';
import { DrawerTitle } from '../DrawerTitle';

describe('DrawerClose', () => {
  it('asks the drawer it sits in to close', () => {
    const onOpenChange = vi.fn<(isOpen: boolean) => void>();
    render(
      <Drawer onOpenChange={onOpenChange} open>
        <DrawerContent aria-describedby={undefined}>
          <DrawerTitle>Suggestions</DrawerTitle>
          <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('marks itself as the drawer close control', () => {
    render(
      <Drawer open>
        <DrawerContent aria-describedby={undefined}>
          <DrawerTitle>Suggestions</DrawerTitle>
          <DrawerClose>Close</DrawerClose>
        </DrawerContent>
      </Drawer>,
    );
    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute(
      'data-slot',
      'drawer-close',
    );
  });
});
