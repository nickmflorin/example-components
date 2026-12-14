import type { FC, ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import { fireEvent, render, screen } from '@testing-library/react';
import { Users } from 'lucide-react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { AppShellSidebarProps } from '../shell/app-shell-sidebar';

import { SidebarProvider } from '../../../shadcn/sidebar';
import { AppShellSidebar, ShellNavGroup, ShellNavItem } from '../shell/app-shell-sidebar';

const CurationGroup: FC = () => (
  <ShellNavGroup label='Curation'>
    <ShellNavItem href='/projects' icon={Users} isActive label='Projects' />
    <ShellNavItem badge={3} href='/imports' icon={Users} isActive={false} label='Imports' />
  </ShellNavGroup>
);

const TestShell: FC<Partial<AppShellSidebarProps> & { readonly routes?: ReactNode }> = ({
  brandHref = '/projects',
  brandName = 'Acme',
  brandTagline = 'Admin console',
  children = <CurationGroup />,
  footer = <span>the footer</span>,
  routes = null,
}) => (
  <MemoryRouter initialEntries={['/']}>
    <SidebarProvider>
      <AppShellSidebar
        brandHref={brandHref}
        brandName={brandName}
        brandTagline={brandTagline}
        footer={footer}
      >
        {children}
      </AppShellSidebar>
      {routes}
    </SidebarProvider>
  </MemoryRouter>
);

describe('AppShellSidebar', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        addEventListener: vi.fn(),
        matches: false,
        removeEventListener: vi.fn(),
      }),
    );
  });

  it('names the brand and links it home', () => {
    render(<TestShell />);
    expect(screen.getByRole('link', { name: /Acme/ })).toHaveAttribute('href', '/projects');
  });

  it('renders each group and its items', () => {
    render(<TestShell />);
    expect(screen.getByText('Curation')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Projects/ })).toHaveAttribute('href', '/projects');
  });

  it('shows a badge only where the caller supplied one', () => {
    render(<TestShell />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders the footer the caller passed', () => {
    render(<TestShell />);
    expect(screen.getByText('the footer')).toBeInTheDocument();
  });

  it('takes its text from props rather than reading a translation runtime', () => {
    render(<TestShell />);
    expect(screen.getByText('Admin console')).toBeInTheDocument();
  });

  it('omits the tagline row when the caller has none to show', () => {
    render(<TestShell brandTagline={null} />);
    expect(screen.queryByText('Admin console')).not.toBeInTheDocument();
  });

  it('renders an unlabeled group with no group-label element', () => {
    render(
      <TestShell>
        <ShellNavGroup>
          <ShellNavItem href='/settings' icon={Users} isActive={false} label='Settings' />
        </ShellNavGroup>
      </TestShell>,
    );
    expect(screen.queryByText('Curation')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Settings/ })).toHaveAttribute('href', '/settings');
  });

  it('renders whatever else a caller puts in a group, beside its items', () => {
    render(
      <TestShell>
        <ShellNavGroup label='Curation'>
          <li>a switcher</li>
          <ShellNavItem href='/imports' icon={Users} isActive={false} label='Imports' />
        </ShellNavGroup>
      </TestShell>,
    );

    const group = screen.getByTestId('shell-nav-group');
    expect(group).toHaveTextContent('Curation');
    expect(group).toHaveTextContent('a switcher');
    expect(group).toContainElement(screen.getByRole('link', { name: /Imports/ }));
  });

  it('gives a badge its accessible label only when the caller supplied one', () => {
    render(
      <TestShell>
        <ShellNavGroup label='Curation'>
          <ShellNavItem
            badge={3}
            badgeAriaLabel='3 imports in progress'
            href='/imports'
            icon={Users}
            isActive={false}
            label='Imports'
          />
        </ShellNavGroup>
      </TestShell>,
    );
    expect(screen.getByLabelText('3 imports in progress')).toBeInTheDocument();
  });

  it('navigates a nav item by client-side history push, not a full page load', () => {
    /* A plain <a href> also renders an <a> with the right href, but a full page load tears down the
       hoisted device/session machines. MemoryRouter updates matched <Routes> only on a real
       <Link>'s history push, so a plain anchor fails here. */
    render(
      <TestShell
        routes={
          <Routes>
            <Route element={<div>Home screen</div>} path='/' />
            <Route element={<div>Projects screen</div>} path='/projects' />
          </Routes>
        }
      />,
    );
    expect(screen.getByText('Home screen')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Projects/ }));

    expect(screen.getByText('Projects screen')).toBeInTheDocument();
    expect(screen.getByText('the footer')).toBeInTheDocument();
  });
});
