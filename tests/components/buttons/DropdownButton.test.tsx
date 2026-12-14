import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DropdownButton } from '../../../src/components/buttons/DropdownButton';

describe('DropdownButton', () => {
  it('draws its label with a chevron after it', () => {
    render(<DropdownButton>Subscription</DropdownButton>);
    const button = screen.getByRole('button', { name: 'Subscription' });
    expect(button).toContainHTML('data-slot="chevron-icon"');
  });

  it.each([
    ['lg', 'size-icon-md'],
    ['md', 'size-icon-md'],
    ['sm', 'size-icon-sm'],
    ['xxs', 'size-icon-xs'],
  ] as const)('sizes the chevron on a %s button to %s', (size, iconClass) => {
    render(<DropdownButton size={size}>Subscription</DropdownButton>);
    const button = screen.getByRole('button', { name: 'Subscription' });
    expect(button).toContainHTML(iconClass);
  });

  it('forwards the button props and merges className after its own spacing', () => {
    render(
      <DropdownButton className='w-full' size='sm'>
        Subscription
      </DropdownButton>,
    );
    const button = screen.getByRole('button', { name: 'Subscription' });
    expect(button).toHaveClass('gap-1.5', 'w-full');
    expect(button).not.toHaveClass('gap-3');
    expect(button).toHaveAttribute('data-size', 'sm');
  });
});
