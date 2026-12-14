import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UserMessageCloseButton } from '../../user-message/UserMessageCloseButton';

describe('UserMessageCloseButton', () => {
  it('renders a ghost icon button named for closing, drawing an X', () => {
    render(<UserMessageCloseButton />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-variant', 'ghost');
    expect(button).toContainHTML('lucide-x');
  });

  it('takes the accessible name the caller gives it', () => {
    render(<UserMessageCloseButton aria-label='Dismiss' />);
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it.each([
    ['sm', 'icon-xs'],
    ['md', 'icon-sm'],
    ['lg', 'icon-sm'],
  ] as const)('takes the button size of a %s message', (density, size) => {
    render(<UserMessageCloseButton density={density} />);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('data-size', size);
  });

  it('forwards the handler and merges the caller class onto its root', () => {
    const onClick = vi.fn();
    render(<UserMessageCloseButton className='absolute end-3 top-3' onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).toHaveClass('absolute', 'end-3', 'top-3', 'rounded-full');
  });
});
