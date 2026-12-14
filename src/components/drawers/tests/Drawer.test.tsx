import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerContent } from '../DrawerContent';
import { DrawerTitle } from '../DrawerTitle';

describe('Drawer', () => {
  it.each<[string, boolean, boolean]>([
    ['open', true, true],
    ['closed', false, false],
  ])('renders its content only while %s', (_label, isOpen, isRendered) => {
    render(
      <Drawer open={isOpen}>
        <DrawerContent aria-describedby={undefined}>
          <DrawerTitle>Suggestions</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    expect(screen.queryByRole('dialog') !== null).toBe(isRendered);
  });
});
