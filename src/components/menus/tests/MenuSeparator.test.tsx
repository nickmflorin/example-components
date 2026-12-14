import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuSeparator } from '../MenuSeparator';

describe('MenuSeparator', () => {
  it('renders a rule marked as the menu separator', () => {
    render(<MenuSeparator data-testid='separator' />);
    expect(screen.getByTestId('separator')).toHaveAttribute('data-slot', 'menu-separator');
  });

  it('merges the caller className onto the rule', () => {
    render(<MenuSeparator className='my-4' data-testid='separator' />);
    expect(screen.getByTestId('separator')).toHaveClass('my-4');
  });
});
