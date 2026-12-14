import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Drawer } from '../Drawer';
import { DrawerPortal } from '../DrawerPortal';

describe('DrawerPortal', () => {
  it('renders its children into the document body, outside the tree that holds it', () => {
    render(
      <Drawer open>
        <section aria-label='Page'>
          <DrawerPortal>
            <p>Portalled</p>
          </DrawerPortal>
        </section>
      </Drawer>,
    );
    expect(screen.getByRole('region', { name: 'Page' })).not.toContainElement(
      screen.getByText('Portalled'),
    );
  });
});
