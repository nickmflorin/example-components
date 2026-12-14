import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SidebarContainer } from '../frame/SidebarContainer';

const SidebarRegionClasses = 'relative flex h-full max-h-full min-h-full shrink-0 overflow-hidden';

describe('SidebarContainer', () => {
  it('renders a div carrying the rail region classes around what it is given', () => {
    render(
      <SidebarContainer data-testid='rail'>
        <nav>Sidebar rail</nav>
      </SidebarContainer>,
    );
    const rail = screen.getByTestId('rail');
    expect(rail.tagName).toBe('DIV');
    expect(rail.className).toBe(SidebarRegionClasses);
    expect(rail).toContainElement(screen.getByText('Sidebar rail'));
  });

  it('gives the rail a definite-height box that clips rather than scrolls', () => {
    render(
      <SidebarContainer data-testid='rail'>
        <nav>Sidebar rail</nav>
      </SidebarContainer>,
    );
    const classes = screen.getByTestId('rail').className.split(' ');
    expect(classes).toStrictEqual(
      expect.arrayContaining(['h-full', 'max-h-full', 'min-h-full', 'overflow-hidden']),
    );
    expect(classes).not.toContain('overflow-y-auto');
  });

  it('lets a consumer class win a conflict with a default', () => {
    render(
      <SidebarContainer className='max-h-screen' data-testid='rail'>
        <nav>Sidebar rail</nav>
      </SidebarContainer>,
    );
    const classes = screen.getByTestId('rail').className.split(' ');
    expect(classes).toContain('max-h-screen');
    expect(classes).not.toContain('max-h-full');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <SidebarContainer className='overflow-visible rounded-lg' data-testid='rail'>
        <nav>Sidebar rail</nav>
      </SidebarContainer>,
    );
    const classes = screen.getByTestId('rail').className.split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-visible');
    expect(classes).toContain('rounded-lg');
  });

  it('forwards the full prop surface of the div it wraps, the ref included', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SidebarContainer data-role='rail' data-testid='rail' id='app-sidebar' ref={ref}>
        <nav>Sidebar rail</nav>
      </SidebarContainer>,
    );
    const rail = screen.getByTestId('rail');
    expect(rail.id).toBe('app-sidebar');
    expect(rail.dataset.role).toBe('rail');
    expect(ref.current).toBe(rail);
  });
});
