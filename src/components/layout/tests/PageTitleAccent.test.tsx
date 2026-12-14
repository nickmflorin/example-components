import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageTitleAccent } from '../pages/PageTitleAccent';

describe('PageTitleAccent', () => {
  it('renders a primary-colored span', () => {
    render(<PageTitleAccent>Items</PageTitleAccent>);
    const accent = screen.getByText('Items');
    expect(accent.tagName).toBe('SPAN');
    expect(accent.className).toBe('text-primary');
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(<PageTitleAccent className='text-muted-foreground'>Items</PageTitleAccent>);
    const classes = screen.getByText('Items').className.split(' ');
    expect(classes).toContain('text-muted-foreground');
    expect(classes).not.toContain('text-primary');
  });
});
