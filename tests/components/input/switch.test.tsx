import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Switch } from '../../../src/shadcn/switch';

describe('Switch', () => {
  it('renders a switch with data-slot', () => {
    render(<Switch />);
    const control = screen.getByRole('switch');
    expect(control).toHaveAttribute('data-slot', 'switch');
    expect(control).toHaveAttribute('data-state', 'unchecked');
  });

  it('toggles checked state on click', () => {
    render(<Switch />);
    const control = screen.getByRole('switch');
    fireEvent.click(control);
    expect(control).toHaveAttribute('data-state', 'checked');
  });

  it('defaults to the default size', () => {
    render(<Switch />);
    expect(screen.getByRole('switch')).toHaveAttribute('data-size', 'default');
  });

  it('applies the sm size', () => {
    render(<Switch size='sm' />);
    expect(screen.getByRole('switch')).toHaveAttribute('data-size', 'sm');
  });

  it('merges a custom className', () => {
    render(<Switch className='my-switch' />);
    expect(screen.getByRole('switch').className).toContain('my-switch');
  });
});
