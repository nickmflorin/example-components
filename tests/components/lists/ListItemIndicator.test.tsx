import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemIndicator, ListItemIndicatorVariant } from '../../../src/components/lists';

describe('ListItemIndicator', () => {
  it.each<[string, ListItemIndicatorVariant, string, string]>([
    ['filled', ListItemIndicatorVariant.Filled, 'bg-primary', 'border-muted-foreground/40'],
    ['hollow', ListItemIndicatorVariant.Hollow, 'border-muted-foreground/40', 'bg-primary'],
  ])('draws a %s dot, and not the other variant', (_label, variant, drawn, notDrawn) => {
    render(<ListItemIndicator data-testid='indicator' variant={variant} />);
    expect(screen.getByTestId('indicator').innerHTML).toContain(drawn);
    expect(screen.getByTestId('indicator').innerHTML).not.toContain(notDrawn);
  });

  it('renders the label as screen-reader-only text', () => {
    render(<ListItemIndicator label='Unread' variant='filled' />);
    expect(screen.getByText('Unread')).toHaveClass('sr-only');
  });

  it('renders no text at all when no label is passed', () => {
    render(<ListItemIndicator data-testid='indicator' variant='hollow' />);
    expect(screen.getByTestId('indicator').textContent).toBe('');
  });

  it.each<[string, ListItemIndicatorVariant]>([
    ['filled', ListItemIndicatorVariant.Filled],
    ['hollow', ListItemIndicatorVariant.Hollow],
  ])('aligns a %s indicator to the start of its row, whatever the row holds', (_label, variant) => {
    render(<ListItemIndicator data-testid='indicator' variant={variant} />);
    expect(screen.getByTestId('indicator')).toHaveClass('self-start');
    expect(screen.getByTestId('indicator').className).not.toContain('group-has');
  });

  it("merges a caller's className onto the indicator", () => {
    render(<ListItemIndicator className='extra' data-testid='indicator' variant='filled' />);
    expect(screen.getByTestId('indicator')).toHaveClass('extra', 'shrink-0');
  });
});
