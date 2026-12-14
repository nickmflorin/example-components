import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarItemDescription } from '../items/SidebarItemDescription';

describe('SidebarItemDescription', () => {
  it('renders its children in a span carrying its own classes', () => {
    render(<SidebarItemDescription>Recently added</SidebarItemDescription>);
    const description = screen.getByText('Recently added');
    expect(description.tagName).toBe('SPAN');
    expect(description).toHaveClass('text-xs', 'text-muted-foreground', 'font-medium');
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(<SidebarItemDescription className='text-sm'>Recently added</SidebarItemDescription>);
    const description = screen.getByText('Recently added');
    expect(description).toHaveClass('text-sm');
    expect(description).not.toHaveClass('text-xs');
  });
});
