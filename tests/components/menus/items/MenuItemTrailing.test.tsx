import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MenuItemTrailing } from '../../../../src/components/menus/items';

describe('MenuItemTrailing', () => {
  it('keeps its content at its natural width in small muted text', () => {
    render(<MenuItemTrailing>12</MenuItemTrailing>);
    expect(screen.getByText('12')).toHaveClass(
      'flex',
      'shrink-0',
      'items-center',
      'text-xs',
      'text-muted-foreground',
    );
  });

  it('lets a caller className join its classes', () => {
    render(<MenuItemTrailing className='font-bold'>12</MenuItemTrailing>);
    expect(screen.getByText('12')).toHaveClass('shrink-0', 'font-bold');
  });
});
