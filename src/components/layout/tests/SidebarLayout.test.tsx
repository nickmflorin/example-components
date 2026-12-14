import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarLayout } from '../frame/SidebarLayout';

const SidebarLayoutClasses =
  'relative flex w-full max-w-full min-w-full grow min-h-0 overflow-hidden';

const SidebarRegionClasses = 'relative flex h-full max-h-full min-h-full shrink-0 overflow-hidden';

const ContentRegionClasses =
  'relative flex h-full max-h-full min-h-full min-w-0 grow flex-col overflow-hidden';

describe('SidebarLayout', () => {
  it('renders a row holding a sidebar region and a content region, each constrained', () => {
    render(
      <SidebarLayout data-testid='sidebar-layout' sidebar={<nav>Sidebar rail</nav>}>
        <p>Page content</p>
      </SidebarLayout>,
    );
    const sidebarRegion = screen.getByTestId('sidebar-layout-sidebar');
    const contentRegion = screen.getByTestId('sidebar-layout-content');
    expect(screen.getByTestId('sidebar-layout').className).toBe(SidebarLayoutClasses);
    expect(sidebarRegion.className).toBe(SidebarRegionClasses);
    expect(contentRegion.className).toBe(ContentRegionClasses);
    expect(sidebarRegion).toContainElement(screen.getByText('Sidebar rail'));
    expect(contentRegion).toContainElement(screen.getByText('Page content'));
  });

  it('renders every region as a div, so the split adds no landmark', () => {
    render(
      <SidebarLayout data-testid='sidebar-layout' sidebar={<nav>Sidebar rail</nav>}>
        <p>Page content</p>
      </SidebarLayout>,
    );
    expect(screen.getByTestId('sidebar-layout').tagName).toBe('DIV');
    expect(screen.getByTestId('sidebar-layout-sidebar').tagName).toBe('DIV');
    expect(screen.getByTestId('sidebar-layout-content').tagName).toBe('DIV');
  });

  it('gives the sidebar region a definite-height box that clips rather than scrolls', () => {
    render(
      <SidebarLayout data-testid='sidebar-layout' sidebar={<nav>Sidebar rail</nav>}>
        <p>Page content</p>
      </SidebarLayout>,
    );
    const sidebarRegion = screen.getByTestId('sidebar-layout-sidebar');
    const classes = sidebarRegion.className.split(' ');
    expect(sidebarRegion).not.toBe(screen.getByTestId('sidebar-layout-content'));
    expect(classes).toStrictEqual(
      expect.arrayContaining(['h-full', 'max-h-full', 'min-h-full', 'overflow-hidden']),
    );
    expect(classes).not.toContain('overflow-y-auto');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <SidebarLayout
        className='overflow-visible rounded-lg'
        data-testid='layout'
        sidebar={<nav>Sidebar rail</nav>}
      >
        <p>Page content</p>
      </SidebarLayout>,
    );
    const classes = screen.getByTestId('layout').className.split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-visible');
    expect(classes).toContain('rounded-lg');
  });

  it('nests inside another SidebarLayout without producing a landmark of any kind', () => {
    render(
      <SidebarLayout data-testid='outer-layout' sidebar={<nav>Shell rail</nav>}>
        <SidebarLayout data-testid='inner-layout' sidebar={<nav>Settings rail</nav>}>
          <p>Nested content</p>
        </SidebarLayout>
      </SidebarLayout>,
    );
    expect(screen.queryAllByRole('main')).toHaveLength(0);
    expect(screen.queryAllByRole('banner')).toHaveLength(0);
    expect(screen.getByTestId('inner-layout').className).toBe(SidebarLayoutClasses);
  });
});
