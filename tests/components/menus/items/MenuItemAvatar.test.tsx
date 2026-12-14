import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuItemAvatar } from '../../../../src/components/menus/items';

describe('MenuItemAvatar', () => {
  it('draws the avatar at its smallest size, hidden from assistive technology', () => {
    render(<MenuItemAvatar data-testid='avatar' name='Jordan Avery' />);
    expect(screen.getByTestId('avatar')).toHaveClass('size-7');
    expect(screen.getByTestId('avatar')).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the initials it is given', () => {
    render(<MenuItemAvatar initials='ZZ' />);
    expect(screen.getByText('ZZ')).toBeInTheDocument();
  });
});
