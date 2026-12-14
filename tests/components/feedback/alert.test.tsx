import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Alert, AlertDescription, AlertTitle } from '../../../src/shadcn/alert';

describe('Alert', () => {
  it('renders with role="alert" and data-slot', () => {
    render(<Alert>Heads up</Alert>);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('data-slot', 'alert');
    expect(alert).toHaveTextContent('Heads up');
  });

  it('applies the default variant', () => {
    render(<Alert>x</Alert>);
    expect(screen.getByRole('alert').className).toContain('bg-card');
  });

  it('applies the destructive variant', () => {
    render(<Alert variant='destructive'>x</Alert>);
    expect(screen.getByRole('alert').className).toContain('text-destructive');
  });

  it('merges a custom className', () => {
    render(<Alert className='my-alert'>x</Alert>);
    expect(screen.getByRole('alert').className).toContain('my-alert');
  });

  it('alertTitle renders with data-slot', () => {
    render(<AlertTitle>Title</AlertTitle>);
    const el = screen.getByText('Title');
    expect(el).toHaveAttribute('data-slot', 'alert-title');
  });

  it('alertDescription renders with data-slot', () => {
    render(<AlertDescription>Detail</AlertDescription>);
    const el = screen.getByText('Detail');
    expect(el).toHaveAttribute('data-slot', 'alert-description');
  });
});
