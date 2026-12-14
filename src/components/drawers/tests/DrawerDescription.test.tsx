import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerContent } from '../DrawerContent';
import { DrawerDescription } from '../DrawerDescription';
import { DrawerTitle } from '../DrawerTitle';

describe('DrawerDescription', () => {
  it('describes the drawer it sits in, in muted body copy', () => {
    render(
      <Drawer open>
        <DrawerContent>
          <DrawerTitle>Suggestions</DrawerTitle>
          <DrawerDescription>Suggestions based on your past conversations.</DrawerDescription>
        </DrawerContent>
      </Drawer>,
    );
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      'Suggestions based on your past conversations.',
    );
    expect(screen.getByText('Suggestions based on your past conversations.')).toHaveClass(
      'text-sm',
      'text-muted-foreground',
    );
  });
});
