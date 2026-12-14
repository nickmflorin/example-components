import type { ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Main } from '../frame/Main';

const RowClasses = 'relative flex w-full max-w-full min-w-full grow min-h-0 overflow-hidden';

const SidebarRegionClasses = 'relative flex h-full max-h-full min-h-full shrink-0 overflow-hidden';

const ContentRegionClasses =
  'relative flex h-full max-h-full min-h-full min-w-0 grow flex-col overflow-hidden';

/* eslint-disable-next-line react/jsx-no-useless-fragment -- a fragment that renders nothing is the
   input under test: the row must draw no rail for a sidebar that renders nothing. */
const EmptyFragment = <></>;

describe('Main', () => {
  it('renders the content region as a main element carrying the row-item classes', () => {
    render(
      <Main data-testid='main' sidebar={<nav>Sidebar rail</nav>}>
        <p>Page content</p>
      </Main>,
    );
    const content = screen.getByRole('main');
    expect(content.tagName).toBe('MAIN');
    expect(content.className).toBe(ContentRegionClasses);
    expect(content).toContainElement(screen.getByText('Page content'));
  });

  it.each<{ readonly label: string; readonly sidebar: ReactNode }>([
    { label: 'a renderable sidebar', sidebar: <nav>Sidebar rail</nav> },
    { label: 'no sidebar', sidebar: undefined },
  ])('renders the row as a div given $label', ({ sidebar }) => {
    render(
      <Main data-testid='main' sidebar={sidebar}>
        <p>Page content</p>
      </Main>,
    );
    const row = screen.getByTestId('main');
    expect(row.tagName).toBe('DIV');
    expect(row.className).toBe(RowClasses);
  });

  it('wraps a renderable sidebar in a shrink-0 region that sits outside the main element', () => {
    render(
      <Main data-testid='main' sidebar={<nav>Sidebar rail</nav>}>
        <p>Page content</p>
      </Main>,
    );
    const rail = screen.getByText('Sidebar rail');
    expect(screen.getByTestId('main-sidebar').className).toBe(SidebarRegionClasses);
    expect(screen.getByTestId('main-sidebar')).toContainElement(rail);
    expect(screen.getByRole('main')).not.toContainElement(rail);
  });

  it('gives the sidebar region a definite-height box that clips rather than scrolls', () => {
    render(
      <Main data-testid='main' sidebar={<nav>Sidebar rail</nav>}>
        <p>Page content</p>
      </Main>,
    );
    const classes = screen.getByTestId('main-sidebar').className.split(' ');
    expect(classes).toStrictEqual(
      expect.arrayContaining(['h-full', 'max-h-full', 'min-h-full', 'overflow-hidden']),
    );
    expect(classes).not.toContain('overflow-y-auto');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <Main className='overflow-visible rounded-lg' data-testid='main' sidebar={<nav>Rail</nav>}>
        <p>Page content</p>
      </Main>,
    );
    const classes = screen.getByTestId('main').className.split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-visible');
    expect(classes).toContain('rounded-lg');
  });

  it.each<{ readonly label: string; readonly sidebar: ReactNode }>([
    { label: 'undefined', sidebar: undefined },
    { label: 'an empty fragment', sidebar: EmptyFragment },
    { label: 'a blank string', sidebar: '   ' },
  ])(
    'draws no rail while still rendering the main element when the sidebar is $label',
    ({ sidebar }) => {
      render(
        <Main data-testid='main' sidebar={sidebar}>
          <p>Page content</p>
        </Main>,
      );
      expect(screen.queryByTestId('main-sidebar')).toBeNull();
      expect(screen.getByTestId('main')).toContainElement(screen.getByRole('main'));
      expect(screen.getByRole('main').className).toBe(ContentRegionClasses);
    },
  );

  it.each<{ readonly label: string; readonly sidebar: ReactNode }>([
    { label: 'a renderable sidebar', sidebar: <nav>Sidebar rail</nav> },
    { label: 'undefined', sidebar: undefined },
    { label: 'an empty fragment', sidebar: EmptyFragment },
    { label: 'a blank string', sidebar: '   ' },
  ])('exposes exactly one main landmark when the sidebar is $label', ({ sidebar }) => {
    render(
      <Main data-testid='main' sidebar={sidebar}>
        <p>Page content</p>
      </Main>,
    );
    expect(screen.queryAllByRole('main')).toHaveLength(1);
  });
});
