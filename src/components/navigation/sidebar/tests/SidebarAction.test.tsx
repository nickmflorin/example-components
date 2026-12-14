import type { ComponentProps, FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SidebarAction } from '../SidebarAction';

const Glyph: FC<ComponentProps<'svg'>> = props => <svg data-testid='glyph' {...props} />;

describe('SidebarAction', () => {
  it('renders a button of type button when it adopts no element of its own', () => {
    render(<SidebarAction icon={Glyph}>Back to app</SidebarAction>);
    const action = screen.getByRole('button', { name: 'Back to app' });
    expect(action).toHaveAttribute('type', 'button');
    expect(action).toHaveAttribute('data-slot', 'sidebar-action');
  });

  it('adopts the element it is given and re-parents its content into it', () => {
    render(
      <SidebarAction icon={Glyph} render={<a href='/items'>Replaced</a>}>
        Back to app
      </SidebarAction>,
    );
    const action = screen.getByRole('link', { name: 'Back to app' });
    expect(action).toHaveAttribute('href', '/items');
    expect(action).toHaveAttribute('data-slot', 'sidebar-action');
    expect(screen.getByTestId('glyph')).toBeInTheDocument();
  });

  it('replaces the children of the element it adopts, so the icon is not dropped', () => {
    render(
      <SidebarAction icon={Glyph} render={<a href='/items'>Old content</a>}>
        Back to app
      </SidebarAction>,
    );
    const action = screen.getByRole('link', { name: 'Back to app' });
    expect(action).not.toHaveTextContent('Old content');
    expect(screen.getByTestId('glyph')).toBeInTheDocument();
  });

  it('takes the rail item tint on hover and its deeper one under a press', () => {
    expect.assertions(3);
    render(<SidebarAction>Back to app</SidebarAction>);
    const action = screen.getByRole('button', { name: 'Back to app' });
    expect(action).toHaveClass('hover:bg-sidebar-hover');
    expect(action).toHaveClass('active:bg-sidebar-pressed');
    expect(action).toHaveClass('active:translate-y-[0.5px]');
  });

  it('never carries the active treatment, because an action is not a place to be', () => {
    expect.assertions(2);
    render(<SidebarAction>Back to app</SidebarAction>);
    const action = screen.getByRole('button', { name: 'Back to app' });
    expect(action).not.toHaveAttribute('data-state');
    expect(action.className).not.toContain('data-[state=active]');
  });

  it('renders outside a rail provider, which is what lets a drawer head hold one', () => {
    expect(() => render(<SidebarAction>Back to app</SidebarAction>)).not.toThrow();
  });

  it('renders no icon slot when it is given no icon', () => {
    render(<SidebarAction>Back to app</SidebarAction>);
    expect(screen.queryByTestId('glyph')).toBeNull();
  });

  it('reports a click through the handler it is given', () => {
    const onClick = vi.fn();
    render(<SidebarAction onClick={onClick}>Back to app</SidebarAction>);
    fireEvent.click(screen.getByRole('button', { name: 'Back to app' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('lets a caller override the classes it defaults to', () => {
    expect.assertions(1);
    render(<SidebarAction className='px-0'>Back to app</SidebarAction>);
    expect(screen.getByRole('button', { name: 'Back to app' })).not.toHaveClass('px-3');
  });
});
