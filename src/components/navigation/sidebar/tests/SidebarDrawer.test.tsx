import type { ComponentProps, FC } from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { SidebarItemDefinitions } from '../types';

import { SidebarCloseReason } from '../context';
import { useSidebarState } from '../hooks';
import { SidebarItem } from '../items/SidebarItem';
import { SidebarStateProvider } from '../providers/SidebarStateProvider';
import { SidebarDrawer } from '../SidebarDrawer';
import { SidebarTrigger } from '../SidebarTrigger';

const Glyph: FC<ComponentProps<'svg'>> = props => <svg {...props} />;

const Items: SidebarItemDefinitions = [
  {
    description: 'Email, password, logins',
    href: '#account',
    icon: Glyph,
    label: 'Account',
    value: 'account',
  },
  {
    description: 'Plan, payment, invoices',
    href: '#billing',
    icon: Glyph,
    label: 'Billing',
    value: 'billing',
  },
];

const CloseReasonReadout: FC = () => (
  <span data-testid='close-reason'>{useSidebarState().closeReason ?? 'open'}</span>
);

const TestSidebarDrawer: FC<{ readonly onValueChange?: (value: string) => void }> = ({
  onValueChange,
}) => (
  <SidebarStateProvider isInitiallyOpen>
    <CloseReasonReadout />
    <SidebarTrigger aria-label='Open the sections' />
    <SidebarDrawer
      aria-label='Settings sections'
      items={Items}
      onValueChange={onValueChange}
      title='Settings'
    />
  </SidebarStateProvider>
);

describe('SidebarDrawer', () => {
  it('renders its items as a labelled navigation landmark when it is open', () => {
    render(<TestSidebarDrawer />);
    const rail = screen.getByRole('navigation', { name: 'Settings sections' });
    expect(within(rail).getByRole('link', { name: /Account/ })).toHaveAttribute('href', '#account');
    expect(within(rail).getByRole('link', { name: /Billing/ })).toBeInTheDocument();
  });

  it('draws no landmark when its items are controls over a view rather than navigation', () => {
    render(
      <SidebarStateProvider isInitiallyOpen>
        <SidebarDrawer aria-label='View controls' isNavigation={false} items={Items} title='View' />
      </SidebarStateProvider>,
    );
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('gives its items the drawer treatment rather than the rail it shares a component with', () => {
    expect.assertions(3);
    render(<TestSidebarDrawer />);
    const item = screen.getByRole('link', { name: /Account/ });
    expect(item).toHaveClass('min-h-11');
    expect(item.className).not.toContain('shadow-[0_0_12px_var(--color-sidebar-active-glow)]');
    expect(item.className).not.toContain('active:translate-y-');
  });

  it('centres an item carrying no description, rather than stranding it against the top', () => {
    expect.assertions(2);
    render(
      <SidebarStateProvider isInitiallyOpen>
        <SidebarDrawer
          items={[{ href: '#account', icon: Glyph, label: 'Account', value: 'account' }]}
          title='Settings'
        />
      </SidebarStateProvider>,
    );
    const item = screen.getByRole('link', { name: /Account/ });
    expect(item.className).not.toContain('items-start');
    expect(item).toHaveClass('min-h-10');
  });

  it('top-aligns an item that does carry one, so its icon sits beside the label', () => {
    expect.assertions(2);
    render(<TestSidebarDrawer />);
    const item = screen.getByRole('link', { name: /Account/ });
    expect(item).toHaveClass('items-start');
    expect(item).toHaveClass('min-h-11');
  });

  it('spaces its items the same at every width, unlike a rail', () => {
    expect.assertions(2);
    render(<TestSidebarDrawer />);
    const item = screen.getByRole('link', { name: /Account/ });
    expect(item).toHaveClass('px-2', 'py-1.5');
    expect(item.className).not.toContain('/sidebar:');
  });

  it('declares no container, since nothing inside it reads a width', () => {
    expect.assertions(1);
    render(<TestSidebarDrawer />);
    expect(document.body.innerHTML).not.toContain('@container/sidebar');
  });

  it('carries the shell surface and a bounded width, rather than filling the viewport', () => {
    expect.assertions(3);
    render(<TestSidebarDrawer />);
    const sheet = screen.getByRole('dialog');
    expect(sheet).toHaveClass('bg-surface-raised');
    expect(sheet).toHaveClass('w-[300px]');
    expect(sheet).toHaveClass('max-w-[85vw]');
  });

  it('names itself for assistive technology without drawing the name', () => {
    expect.assertions(2);
    render(<TestSidebarDrawer />);
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Settings');
    expect(screen.getByText('Settings')).toHaveClass('sr-only');
  });

  it('renders its items expanded, so every description is on screen', () => {
    render(<TestSidebarDrawer />);
    expect(screen.getByText('Email, password, logins')).toBeInTheDocument();
    expect(screen.getByText('Plan, payment, invoices')).toBeInTheDocument();
  });

  it('records a pick as the reason it closed, which is what withdraws its slide', () => {
    expect.assertions(1);
    render(<TestSidebarDrawer />);
    fireEvent.click(screen.getByRole('link', { name: /Billing/ }));
    expect(screen.getByTestId('close-reason')).toHaveTextContent(SidebarCloseReason.Navigated);
  });

  it('records a dismissal as the reason it closed, which keeps its slide', () => {
    expect.assertions(1);
    render(<TestSidebarDrawer />);
    fireEvent.keyDown(screen.getByText('Email, password, logins'), {
      code: 'Escape',
      key: 'Escape',
    });
    expect(screen.getByTestId('close-reason')).toHaveTextContent(SidebarCloseReason.Dismissed);
  });

  it('closes when an item is picked, and reports the pick', () => {
    const onValueChange = vi.fn();
    render(<TestSidebarDrawer onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('link', { name: /Billing/ }));
    expect(onValueChange).toHaveBeenCalledWith('billing');
    expect(screen.queryByText('Plan, payment, invoices')).toBeNull();
  });

  it('renders nothing while it is closed', () => {
    render(
      <SidebarStateProvider>
        <SidebarDrawer items={Items} title='Settings' />
      </SidebarStateProvider>,
    );
    expect(screen.queryByText('Email, password, logins')).toBeNull();
  });

  it('closes when it is dismissed rather than picked', () => {
    render(<TestSidebarDrawer />);
    fireEvent.keyDown(screen.getByText('Email, password, logins'), {
      code: 'Escape',
      key: 'Escape',
    });
    expect(screen.queryByText('Email, password, logins')).toBeNull();
  });

  it('places its leading action above the sections, so the way out precedes them', () => {
    expect.assertions(1);
    render(
      <SidebarStateProvider isInitiallyOpen>
        <SidebarDrawer items={Items} leading={<a href='#app'>Back to app</a>} title='Settings' />
      </SidebarStateProvider>,
    );
    expect(
      screen
        .getByRole('link', { name: 'Back to app' })
        .compareDocumentPosition(screen.getByRole('link', { name: /Account/ })) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('holds its head row open with no action in it, so the first item clears the close', () => {
    expect.assertions(1);
    render(<TestSidebarDrawer />);
    expect(screen.getByText('Settings', { selector: '.min-h-8.pr-10 *' })).toBeInTheDocument();
  });

  it('renders composed children in place of items', () => {
    render(
      <SidebarStateProvider isInitiallyOpen>
        <SidebarDrawer title='Settings'>
          <SidebarItem href='#account' icon={Glyph} label='Account' value='account' />
        </SidebarDrawer>
      </SidebarStateProvider>,
    );
    expect(screen.getByRole('link', { name: /Account/ })).toBeInTheDocument();
  });
});
