import { fireEvent, render, screen } from '@testing-library/react';
import { RotateCw } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';

import type { UserMessageDensity } from '../../user-message/types';
import type { UserMessageActionButtonProps } from '../../user-message/UserMessageActionButton';

import { UserMessage } from '../../user-message/UserMessage';
import { UserMessageActionButton } from '../../user-message/UserMessageActionButton';

describe('UserMessageActionButton', () => {
  it.each<[NonNullable<UserMessageActionButtonProps['variant']>]>([['default'], ['outline']])(
    'wears the %s variant it is given, small and with rounded corners',
    variant => {
      render(<UserMessageActionButton variant={variant}>Try again</UserMessageActionButton>);
      const button = screen.getByRole('button', { name: 'Try again' });
      expect(button).toHaveAttribute('data-variant', variant);
      expect(button).toHaveAttribute('data-size', 'sm');
      expect(button).toHaveClass('h-8', 'rounded-md');
      expect(button).not.toHaveClass('rounded-full');
    },
  );

  it.each<[UserMessageDensity, string, string]>([
    ['sm', 'xs', 'h-7'],
    ['md', 'sm', 'h-8'],
    ['lg', 'default', 'h-9'],
  ])('takes the button size of a %s message, with rounded corners', (density, size, height) => {
    render(
      <UserMessage
        actions={<UserMessageActionButton>Try again</UserMessageActionButton>}
        density={density}
        title="Session couldn't start"
      />,
    );
    const button = screen.getByRole('button', { name: 'Try again' });
    expect(button).toHaveAttribute('data-size', size);
    expect(button).toHaveClass(height, 'rounded-md');
    expect(button).not.toHaveClass('rounded-full');
  });

  it('takes the density it names over the one its message hands down', () => {
    render(
      <UserMessage
        actions={<UserMessageActionButton density='lg'>Try again</UserMessageActionButton>}
        density='sm'
        title="Session couldn't start"
      />,
    );
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveAttribute(
      'data-size',
      'default',
    );
  });

  it('draws the leading icon it is given', () => {
    render(<UserMessageActionButton icon={RotateCw}>Try again</UserMessageActionButton>);
    expect(screen.getByRole('button', { name: 'Try again' })).toContainHTML('lucide-rotate-cw');
  });

  it('forwards the handler and the rest of the button props', () => {
    const onClick = vi.fn();
    render(
      <UserMessageActionButton className='w-full' onClick={onClick} size='lg' type='button'>
        Try again
      </UserMessageActionButton>,
    );
    const button = screen.getByRole('button', { name: 'Try again' });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute('data-size', 'lg');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('w-full');
  });

  it('takes the height of the size it names over the one its density sets', () => {
    render(<UserMessageActionButton size='lg'>Try again</UserMessageActionButton>);
    const button = screen.getByRole('button', { name: 'Try again' });
    expect(button).toHaveClass('h-10');
    expect(button).not.toHaveClass('h-8');
  });
});
