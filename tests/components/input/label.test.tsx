import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Label } from '../../../src/shadcn/label';

describe('Label', () => {
  it('renders a label with data-slot and text', () => {
    render(<Label htmlFor='email'>Email</Label>);
    const label = screen.getByText('Email');
    expect(label).toHaveAttribute('data-slot', 'label');
    expect(label).toHaveAttribute('for', 'email');
  });

  it('merges a custom className', () => {
    render(<Label className='my-label'>x</Label>);
    expect(screen.getByText('x').className).toContain('my-label');
  });
});
