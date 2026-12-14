import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuItemTitle } from '../../../../src/components/menus/items';

describe('MenuItemTitle', () => {
  it('truncates its text to the width of its column', () => {
    render(<MenuItemTitle>A very long item name</MenuItemTitle>);
    expect(screen.getByText('A very long item name')).toHaveClass('block', 'min-w-0', 'truncate');
  });

  it('lets a caller className join its classes', () => {
    render(<MenuItemTitle className='text-error'>Title</MenuItemTitle>);
    expect(screen.getByText('Title')).toHaveClass('truncate', 'text-error');
  });
});
