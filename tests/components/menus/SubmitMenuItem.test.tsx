import type { ComponentProps, ReactNode } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

type StandInProps = Omit<ComponentProps<'button'>, 'title'> & {
  readonly icon?: ReactNode;
  readonly onSelect?: (event: Event) => void;
  readonly title: ReactNode;
};

vi.mock('../../../src/components/menus/DropdownMenuItem', async importOriginal => ({
  ...(await importOriginal<typeof import('../../../src/components/menus/DropdownMenuItem')>()),
  DropdownMenuItem: ({ icon, onSelect, title, ...props }: StandInProps) => (
    <button {...props} onClick={event => onSelect?.(event.nativeEvent)} type='button'>
      {icon}
      {title}
    </button>
  ),
}));

const { SubmitMenuItem } = await import('../../../src/components/menus/SubmitMenuItem');

const submitsOf = (): {
  readonly onSubmit: ReturnType<typeof vi.fn<(event: Event) => void>>;
  readonly stop: () => void;
} => {
  const onSubmit = vi.fn((event: Event) => event.preventDefault());
  document.addEventListener('submit', onSubmit);
  return { onSubmit, stop: () => document.removeEventListener('submit', onSubmit) };
};

describe('SubmitMenuItem', () => {
  it('renders its icon and label', () => {
    expect.hasAssertions();
    render(
      <SubmitMenuItem action='/auth/logout' icon={<i data-testid='icon' />} label='Log out' />,
    );
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('submits a POST form to the action once when the item is selected', () => {
    expect.hasAssertions();
    const { onSubmit, stop } = submitsOf();
    render(<SubmitMenuItem action='/auth/logout' label='Log out' />);
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    stop();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.lastCall?.[0].target).toHaveAttribute('method', 'post');
    expect(onSubmit.mock.lastCall?.[0].target).toHaveAttribute('action', '/auth/logout');
  });

  it('disables the item once the form has been submitted', () => {
    expect.hasAssertions();
    const { stop } = submitsOf();
    render(<SubmitMenuItem action='/auth/logout' label='Log out' />);
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    stop();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeDisabled();
  });

  it('enables the item again when the page is shown from the back/forward cache', () => {
    expect.hasAssertions();
    const { stop } = submitsOf();
    render(<SubmitMenuItem action='/auth/logout' label='Log out' />);
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    stop();
    act(() => {
      window.dispatchEvent(new Event('pageshow'));
    });
    expect(screen.getByRole('button', { name: 'Log out' })).toBeEnabled();
  });

  it('forwards the item props it does not own', () => {
    expect.hasAssertions();
    render(<SubmitMenuItem action='/auth/logout' className='text-red' label='Log out' />);
    expect(screen.getByRole('button', { name: 'Log out' })).toHaveClass('text-red');
  });
});
