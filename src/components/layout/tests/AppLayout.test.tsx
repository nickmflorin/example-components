import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppLayout } from '../frame/AppLayout';

const AppLayoutRootClasses =
  'relative flex h-full max-h-full min-h-full w-full max-w-full min-w-full flex-col ' +
  'overflow-hidden';

const HeaderRegionClasses = 'relative w-full max-w-full min-w-full shrink-0 overflow-hidden';

const FooterRegionClasses = 'relative w-full max-w-full min-w-full shrink-0 overflow-hidden';

const SidebarRegionClasses = 'relative flex h-full max-h-full min-h-full shrink-0 overflow-hidden';

/**
 * Defines the absolute path of the frame module, resolved through `node:path` rather than by
 * resolving a relative reference against `import.meta.url`.
 *
 * The suite runs under jsdom, whose `URL` resolves a relative reference against a `file:` base by
 * discarding everything above the first segment, so `new URL('../frame/AppLayout.tsx', ...)` yields
 * `file:///src/components/layout/frame/AppLayout.tsx` and the read fails with ENOENT.
 */
const FrameDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'frame');

/* eslint-disable-next-line react/jsx-no-useless-fragment -- a fragment that renders nothing is the
   input under test: the header band must not render for a node that renders nothing. */
const EmptyFragment = <></>;

describe('AppLayout', () => {
  it('wraps a renderable header in a band that shrinks to its content and hides overflow', () => {
    render(
      <AppLayout data-testid='app-layout' header={<header>Site header</header>}>
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.getByTestId('app-layout-header').className).toBe(HeaderRegionClasses);
  });

  it('gives the region below the header the remaining height', () => {
    render(
      <AppLayout data-testid='app-layout' header={<header>Site header</header>}>
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.getByTestId('app-layout').className).toBe(AppLayoutRootClasses);
    expect(screen.getByTestId('app-layout-header')).toBeInTheDocument();
    expect(screen.getByTestId('app-layout-body').className.split(' ')).toStrictEqual(
      expect.arrayContaining(['grow', 'min-h-0']),
    );
  });

  it.each<{ readonly header: ReactNode; readonly label: string }>([
    { header: undefined, label: 'undefined' },
    { header: EmptyFragment, label: 'an empty fragment' },
    { header: '   ', label: 'a blank string' },
  ])('renders no header wrapper at all when the header is $label', ({ header }) => {
    render(
      <AppLayout data-testid='app-layout' header={header}>
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.queryByTestId('app-layout-header')).toBeNull();
    expect(screen.getByTestId('app-layout-body')).toBeInTheDocument();
  });

  it('wraps a renderable footer in a band that shrinks to its content', () => {
    render(
      <AppLayout data-testid='app-layout' footer={<footer>Disclosures</footer>}>
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.getByTestId('app-layout-footer').className).toBe(FooterRegionClasses);
  });

  it.each<{ readonly footer: ReactNode; readonly label: string }>([
    { footer: undefined, label: 'undefined' },
    { footer: EmptyFragment, label: 'an empty fragment' },
    { footer: '   ', label: 'a blank string' },
  ])('renders no footer wrapper at all when the footer is $label', ({ footer }) => {
    render(
      <AppLayout data-testid='app-layout' footer={footer}>
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.queryByTestId('app-layout-footer')).toBeNull();
  });

  it('draws the footer outside main, so it stays a contentinfo landmark', () => {
    render(
      <AppLayout footer={<footer>Disclosures</footer>} header={<header>Site header</header>}>
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('main')).not.toContainElement(screen.getByRole('contentinfo'));
  });

  it('holds the arrangement whatever markup each slot brings', () => {
    render(
      <AppLayout
        data-testid='app-layout'
        header={<header className='h-screen w-[9999px]'>Oversized header</header>}
        sidebar={<nav className='fixed inset-0'>Oversized sidebar</nav>}
      >
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.getByTestId('app-layout-header').className).toBe(HeaderRegionClasses);
    expect(screen.getByTestId('main-sidebar').className).toBe(SidebarRegionClasses);
  });

  it('contributes exactly one main landmark, holding the content and not the rail', () => {
    render(
      <AppLayout header={<header>Site header</header>} sidebar={<nav>Rail</nav>}>
        <p>Page content</p>
      </AppLayout>,
    );
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('main')).toContainElement(screen.getByText('Page content'));
    expect(screen.getByRole('main')).not.toContainElement(screen.getByText('Rail'));
    expect(screen.getAllByRole('banner')).toHaveLength(1);
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <AppLayout className='overflow-visible rounded-lg' data-testid='app-layout'>
        <p>Page content</p>
      </AppLayout>,
    );
    const classes = screen.getByTestId('app-layout').className.split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-visible');
    expect(classes).toContain('rounded-lg');
  });

  it.each([
    'AppLayout.tsx',
    'AppRoot.tsx',
    'Content.tsx',
    'Main.tsx',
    'SidebarContainer.tsx',
    'SidebarLayout.tsx',
    'index.ts',
  ])('imports nothing from react-router in %s', fileName => {
    const source = readFileSync(join(FrameDir, fileName), 'utf8');
    expect(source).not.toContain('react-router');
  });
});
