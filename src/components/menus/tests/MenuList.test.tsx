import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuList } from '../MenuList';

describe('MenuList', () => {
  it('renders a region marked as the menu list', () => {
    render(<MenuList />);
    expect(screen.getByRole('listbox')).toHaveAttribute('data-slot', 'menu-list');
  });

  it('exposes the rows it holds through the listbox role', () => {
    render(<MenuList>Rows</MenuList>);
    expect(screen.getByRole('listbox')).toHaveTextContent('Rows');
  });

  it('merges the caller className onto the list', () => {
    render(<MenuList className='max-h-40' />);
    expect(screen.getByRole('listbox')).toHaveClass('max-h-40');
  });
});
