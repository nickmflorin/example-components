import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Toggle, toggleVariants } from '../../../../src/shadcn/toggle';

describe('Toggle', () => {
  it('renders unpressed by default with data-slot', () => {
    render(<Toggle aria-label='Bold'>B</Toggle>);
    const control = screen.getByRole('button', { name: 'Bold' });
    expect(control).toHaveAttribute('data-slot', 'toggle');
    expect(control).toHaveAttribute('aria-pressed', 'false');
  });

  it('renders pressed when defaultPressed is set', () => {
    render(
      <Toggle aria-label='Bold' defaultPressed>
        B
      </Toggle>,
    );
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('fires onPressedChange with the next pressed state on click', async () => {
    expect.hasAssertions();
    const onPressedChange = vi.fn();
    render(
      <Toggle aria-label='Bold' onPressedChange={onPressedChange}>
        B
      </Toggle>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Bold' }));

    expect(onPressedChange.mock.calls[0][0]).toBe(true);
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('merges a custom className', () => {
    render(
      <Toggle aria-label='Bold' className='my-toggle'>
        B
      </Toggle>,
    );
    expect(screen.getByRole('button', { name: 'Bold' }).className).toContain('my-toggle');
  });

  it('applies the outline variant', () => {
    expect(toggleVariants({ variant: 'outline' })).toContain('border-input');
  });
});
