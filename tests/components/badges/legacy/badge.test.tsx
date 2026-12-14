import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from '../../../../src/components/badges/legacy/Badge';

describe('Badge', () => {
  it('renders children as a span by default', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('has data-slot="badge"', () => {
    render(<Badge data-testid='badge'>label</Badge>);
    expect(screen.getByTestId('badge')).toHaveAttribute('data-slot', 'badge');
  });

  it('applies the default variant class', () => {
    render(<Badge data-testid='badge'>default</Badge>);
    expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'default');
  });

  it('applies the secondary variant class', () => {
    render(
      <Badge data-testid='badge' variant='secondary'>
        sec
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'secondary');
    expect(screen.getByTestId('badge').className).toContain('secondary');
  });

  it('applies the destructive variant class', () => {
    render(
      <Badge data-testid='badge' variant='destructive'>
        del
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'destructive');
    expect(screen.getByTestId('badge').className).toContain('destructive');
  });

  it('applies the outline variant class', () => {
    render(
      <Badge data-testid='badge' variant='outline'>
        out
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'outline');
    expect(screen.getByTestId('badge').className).toContain('border-border');
  });

  it('applies the ghost variant', () => {
    render(
      <Badge data-testid='badge' variant='ghost'>
        ghost
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'ghost');
  });

  it('applies the link variant', () => {
    render(
      <Badge data-testid='badge' variant='link'>
        link
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveAttribute('data-variant', 'link');
  });

  it('applies the count variant', () => {
    render(<Badge variant='count'>2</Badge>);
    expect(screen.getByText('2')).toHaveAttribute('data-variant', 'count');
  });

  it('applies the meta variant', () => {
    render(<Badge variant='meta'>Applies to: Dr. Andrew Breck</Badge>);
    expect(screen.getByText('Applies to: Dr. Andrew Breck')).toHaveAttribute(
      'data-variant',
      'meta',
    );
  });

  it('applies additional className', () => {
    render(
      <Badge className='extra' data-testid='badge'>
        label
      </Badge>,
    );
    expect(screen.getByTestId('badge')).toHaveClass('extra');
  });

  it('renders as child element when asChild is true', () => {
    render(
      <Badge asChild>
        <a href='/path'>Link Badge</a>
      </Badge>,
    );
    const link = screen.getByRole('link', { name: 'Link Badge' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('data-slot', 'badge');
  });
});
