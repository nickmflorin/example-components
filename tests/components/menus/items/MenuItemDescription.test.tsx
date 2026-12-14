import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuItemDescription } from '../../../../src/components/menus/items';

describe('MenuItemDescription', () => {
  it('sets its text small and muted, and truncates it by itself', () => {
    render(<MenuItemDescription>Every item you can open</MenuItemDescription>);
    expect(screen.getByText('Every item you can open')).toHaveClass(
      'block',
      'min-w-0',
      'truncate',
      'text-xs',
      'font-medium',
      'text-muted-foreground',
    );
  });

  it('lets a caller className join its classes', () => {
    render(<MenuItemDescription className='italic'>Note</MenuItemDescription>);
    expect(screen.getByText('Note')).toHaveClass('text-muted-foreground', 'italic');
  });
});
