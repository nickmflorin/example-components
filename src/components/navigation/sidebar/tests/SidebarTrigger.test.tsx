import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useSidebarState } from '../hooks/use-sidebar-state';
import { SidebarStateProvider } from '../providers/SidebarStateProvider';
import { SidebarTrigger } from '../SidebarTrigger';

const OpenStateReadout: FC = () => (
  <span data-testid='readout'>{String(useSidebarState().isOpen)}</span>
);

const TestSidebarTrigger: FC = () => (
  <SidebarStateProvider>
    <SidebarTrigger aria-label='Open the sections' />
    <OpenStateReadout />
  </SidebarStateProvider>
);

describe('SidebarTrigger', () => {
  it('renders a button naming what it opens', () => {
    render(<TestSidebarTrigger />);
    const trigger = screen.getByRole('button', { name: 'Open the sections' });
    expect(trigger).toHaveAttribute('data-slot', 'sidebar-trigger');
  });

  it('fills the header band as a square, rather than floating in it as a glyph', () => {
    expect.assertions(1);
    render(<TestSidebarTrigger />);
    expect(screen.getByRole('button', { name: 'Open the sections' })).toHaveClass('size-11');
  });

  it('takes the rail item tint on hover and its deeper one under a press', () => {
    expect.assertions(3);
    render(<TestSidebarTrigger />);
    const trigger = screen.getByRole('button', { name: 'Open the sections' });
    expect(trigger).toHaveClass('hover:bg-sidebar-hover');
    expect(trigger).toHaveClass('active:bg-sidebar-pressed');
    expect(trigger).toHaveClass('active:translate-y-[0.5px]');
  });

  it('states the dark hover, which the button variant would otherwise win on specificity', () => {
    expect.assertions(2);
    render(<TestSidebarTrigger />);
    const trigger = screen.getByRole('button', { name: 'Open the sections' });
    expect(trigger).toHaveClass('dark:hover:bg-sidebar-hover');
    expect(trigger.className).not.toContain('dark:hover:bg-accent');
  });

  it('lets a caller override the size it defaults to', () => {
    expect.assertions(1);
    render(
      <SidebarStateProvider>
        <SidebarTrigger aria-label='Open the sections' className='size-8' />
      </SidebarStateProvider>,
    );
    expect(screen.getByRole('button', { name: 'Open the sections' })).not.toHaveClass('size-11');
  });

  it('opens the drawer when it is pressed, and closes it when pressed again', () => {
    render(<TestSidebarTrigger />);
    const trigger = screen.getByRole('button', { name: 'Open the sections' });
    fireEvent.click(trigger);
    expect(screen.getByTestId('readout')).toHaveTextContent('true');
    fireEvent.click(trigger);
    expect(screen.getByTestId('readout')).toHaveTextContent('false');
  });

  it('takes the width it hides above from the caller, which owns the viewport it turns on', () => {
    expect.assertions(1);
    render(
      <SidebarStateProvider>
        <SidebarTrigger aria-label='Open the sections' className='min-[860px]:hidden' />
      </SidebarStateProvider>,
    );
    expect(screen.getByRole('button', { name: 'Open the sections' })).toHaveClass(
      'min-[860px]:hidden',
    );
  });

  it('throws when it is rendered outside a provider, because it has nothing to open', () => {
    expect(() => render(<SidebarTrigger aria-label='Open the sections' />)).toThrow(
      'A sidebar drawer and its trigger must be rendered inside a sidebar state provider.',
    );
  });
});
