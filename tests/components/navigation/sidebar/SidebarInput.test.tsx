import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarInput } from '../../../../src/components/navigation/sidebar/legacy/SidebarInput';

describe('SidebarInput', () => {
  it('renders an input', () => {
    render(<SidebarInput placeholder='Search' />);
    expect(screen.getByPlaceholderText('Search').tagName).toBe('INPUT');
  });

  it('fills the input with the background in both themes, displacing the surface dark fill', () => {
    render(<SidebarInput placeholder='Search' />);
    expect(screen.getByPlaceholderText('Search')).toHaveClass(
      'bg-background',
      'dark:bg-background',
    );
  });

  it('draws the package input surface, with its focus outline', () => {
    render(<SidebarInput placeholder='Search' />);
    expect(screen.getByPlaceholderText('Search')).toHaveClass(
      'not-aria-invalid:focus-visible:outline-primary/60',
    );
  });

  it('lets a caller class replace the dark fill', () => {
    render(<SidebarInput className='dark:bg-muted' placeholder='Search' />);
    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveClass('dark:bg-muted');
    expect(input).not.toHaveClass('dark:bg-background');
  });

  it('keeps the slot and sidebar markers the generated component sets', () => {
    render(<SidebarInput placeholder='Search' />);
    const input = screen.getByPlaceholderText('Search');
    expect(input).toHaveAttribute('data-slot', 'sidebar-input');
    expect(input).toHaveAttribute('data-sidebar', 'input');
  });
});
