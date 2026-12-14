import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuEmpty } from '../MenuEmpty';

describe('MenuEmpty', () => {
  it('renders its message marked as the menu empty state', () => {
    render(<MenuEmpty>No items match.</MenuEmpty>);
    expect(screen.getByText('No items match.')).toHaveAttribute('data-slot', 'menu-empty');
  });

  it('merges the caller className onto the message', () => {
    render(<MenuEmpty className='italic' data-testid='empty' />);
    expect(screen.getByTestId('empty')).toHaveClass('italic');
  });
});
