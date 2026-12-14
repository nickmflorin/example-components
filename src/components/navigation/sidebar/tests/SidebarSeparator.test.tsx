import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarSeparator } from '../SidebarSeparator';

describe('SidebarSeparator', () => {
  it('renders a horizontal rule between the rail regions', () => {
    render(<SidebarSeparator />);
    expect(screen.getByRole('separator')).toHaveAttribute('data-slot', 'sidebar-separator');
  });

  it('draws itself in the raised surface border, which is the surface a rail sits on', () => {
    expect.assertions(1);
    render(<SidebarSeparator />);
    expect(screen.getByRole('separator')).toHaveClass('border-surface-raised-border');
  });

  it('merges the caller class onto the rule', () => {
    render(<SidebarSeparator className='my-4' />);
    expect(screen.getByRole('separator')).toHaveClass('my-4', 'w-full');
  });
});
