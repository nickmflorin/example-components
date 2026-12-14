import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuItemIcon } from '../../../../src/components/menus/items';

describe('MenuItemIcon', () => {
  it('hides its glyph from assistive technology and keeps it from shrinking', () => {
    render(
      <MenuItemIcon data-testid='icon'>
        <svg />
      </MenuItemIcon>,
    );
    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('icon')).toHaveClass('flex', 'shrink-0', 'justify-center');
  });

  it('lets a caller className join its classes', () => {
    render(<MenuItemIcon className='size-5' data-testid='icon' />);
    expect(screen.getByTestId('icon')).toHaveClass('shrink-0', 'size-5');
  });
});
