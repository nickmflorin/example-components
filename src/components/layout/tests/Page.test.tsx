import type { FC } from 'react';
import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { usePageContext } from '../pages/context';
import { Page } from '../pages/Page';

const PageColumnClasses =
  'relative flex h-full max-h-full min-h-full w-full flex-col gap-3 sm:gap-4';

const PageGutterClasses =
  'px-(--page-gutter-inline,var(--page-gutter,1.5rem)) ' +
  'pt-(--page-gutter-block,var(--page-gutter,1.5rem)) ' +
  'pb-(--page-gutter-block,var(--page-gutter,1.5rem))';

const NonScrollablePageClasses =
  `${PageColumnClasses} max-w-full min-w-full ${PageGutterClasses} ` + 'overflow-hidden';

const ScrollablePageClasses =
  `${PageColumnClasses} max-w-full min-w-full ${PageGutterClasses} overflow-y-auto ` +
  'overflow-x-hidden';

const CappedPageClasses =
  `${PageColumnClasses} mx-auto min-w-0 max-w-(--page-max-width,none) ${PageGutterClasses} ` +
  `overflow-hidden`;

const ContextProbe: FC = () => {
  const context = usePageContext();
  return (
    <span
      data-scrollable={context === null ? 'null' : String(context.isScrollable)}
      data-testid='probe'
    />
  );
};

describe('Page', () => {
  it('publishes its isScrollable on context', () => {
    render(
      <Page isScrollable>
        <ContextProbe />
      </Page>,
    );
    expect(screen.getByTestId('probe').dataset.scrollable).toBe('true');
  });

  it('defaults isScrollable to false', () => {
    render(
      <Page>
        <ContextProbe />
      </Page>,
    );
    expect(screen.getByTestId('probe').dataset.scrollable).toBe('false');
  });

  it('hides overflow by default and scrolls vertically only when declared scrollable', () => {
    render(
      <>
        <Page data-testid='resting-page'>
          <p>Page content</p>
        </Page>
        <Page data-testid='scrolling-page' isScrollable>
          <p>Page content</p>
        </Page>
      </>,
    );
    expect(screen.getByTestId('resting-page').className).toBe(NonScrollablePageClasses);
    expect(screen.getByTestId('scrolling-page').className).toBe(ScrollablePageClasses);
    expect(NonScrollablePageClasses).not.toBe(ScrollablePageClasses);
  });

  it('sets its parts closer on a phone and opens the gap once there is room', () => {
    render(
      <Page data-testid='page'>
        <p>Page content</p>
      </Page>,
    );
    const gaps = screen
      .getByTestId('page')
      .className.split(' ')
      .filter(entry => entry.includes('gap-'));
    expect(gaps).toStrictEqual(['gap-3', 'sm:gap-4']);
    expect(gaps.at(0)).not.toContain(':');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <Page className='overflow-y-auto rounded-lg' data-testid='page'>
        <p>Page content</p>
      </Page>,
    );
    const classes = screen.getByTestId('page').className.split(' ');
    expect(classes).toContain('overflow-hidden');
    expect(classes).not.toContain('overflow-y-auto');
    expect(classes).toContain('rounded-lg');
  });

  it('writes no gutter property at all when it is passed none', () => {
    /* An inline default would beat any class an ancestor sets, so the gutter would be unreachable
       from above. */
    render(
      <Page data-testid='page'>
        <p>Page content</p>
      </Page>,
    );
    expect(screen.getByTestId('page').style.getPropertyValue('--page-gutter')).toBe('');
  });

  it('leaves a gutter an ancestor declared standing rather than shadowing it', () => {
    /* Only the absence of the inline write is asserted: jsdom resolves no custom property through
       `getComputedStyle`, so the resolved value cannot be checked. */
    render(
      <div style={{ '--page-gutter': '3rem' }}>
        <Page data-testid='page'>
          <p>Page content</p>
        </Page>
      </div>,
    );
    expect(screen.getByTestId('page').style.getPropertyValue('--page-gutter')).toBe('');
  });

  it('sets the page gutter custom property to an explicit gutter', () => {
    render(
      <Page data-testid='page' gutter='2.5rem'>
        <p>Page content</p>
      </Page>,
    );
    expect(screen.getByTestId('page').style.getPropertyValue('--page-gutter')).toBe('2.5rem');
  });

  it('keeps a caller style entry alongside the gutter it sets', () => {
    render(
      <Page data-testid='page' gutter='2rem' style={{ rowGap: '3rem' }}>
        <p>Page content</p>
      </Page>,
    );
    const page = screen.getByTestId('page');
    expect(page.style.rowGap).toBe('3rem');
    expect(page.style.getPropertyValue('--page-gutter')).toBe('2rem');
  });

  it('fills its parent when nothing caps it', () => {
    render(
      <Page data-testid='page'>
        <p>Page content</p>
      </Page>,
    );
    expect(screen.getByTestId('page').className).toBe(NonScrollablePageClasses);
  });

  /* A minimum beats a maximum in CSS, so the resting `min-w-full` would leave a cap inert. */
  it('trades its resting width for a centred cap when one is given', () => {
    render(
      <Page data-testid='page' maxWidth='1200px'>
        <p>Page content</p>
      </Page>,
    );
    const { className } = screen.getByTestId('page');
    expect(className).toBe(CappedPageClasses);
    expect(className).not.toContain('min-w-full');
  });

  it('sets the page max width custom property to an explicit cap', () => {
    render(
      <Page data-testid='page' maxWidth='1200px'>
        <p>Page content</p>
      </Page>,
    );
    expect(screen.getByTestId('page').style.getPropertyValue('--page-max-width')).toBe('1200px');
  });

  it('writes no max width property at all when it is passed none', () => {
    render(
      <Page data-testid='page'>
        <p>Page content</p>
      </Page>,
    );
    expect(screen.getByTestId('page').style.getPropertyValue('--page-max-width')).toBe('');
  });

  it.each<[string, `${number}px` | number]>([
    ['a pixel string', '1200px'],
    ['a bare number', 1200],
  ])('normalizes %s to the same cap', (_label, maxWidth) => {
    render(
      <Page data-testid='page' maxWidth={maxWidth}>
        <p>Page content</p>
      </Page>,
    );
    expect(screen.getByTestId('page').style.getPropertyValue('--page-max-width')).toBe('1200px');
  });

  it.each<[string, `${number}px` | number]>([
    ['zero', 0],
    ['a negative width', -1200],
    ['a fractional width', 1200.5],
    ['a fractional pixel string', '1200.5px'],
    ['a width that is not a number', Number.NaN],
    ['an unbounded width', Number.POSITIVE_INFINITY],
  ])('renders uncapped and warns when given %s', (_label, maxWidth) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render(
      <Page data-testid='page' maxWidth={maxWidth}>
        <p>Page content</p>
      </Page>,
    );
    const page = screen.getByTestId('page');
    expect(page.className).toBe(NonScrollablePageClasses);
    expect(page.style.getPropertyValue('--page-max-width')).toBe('');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('warns once for a cap it has already rejected, however often that cap renders', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render(
      <Page maxWidth={-99}>
        <p>Page content</p>
      </Page>,
    );
    render(
      <Page maxWidth={-99}>
        <p>Page content</p>
      </Page>,
    );
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('reports a second invalid cap it has not seen before', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render(
      <Page maxWidth={-101}>
        <p>Page content</p>
      </Page>,
    );
    render(
      <Page maxWidth={-102}>
        <p>Page content</p>
      </Page>,
    );
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  it('keeps a caller style entry alongside a gutter and a cap it sets together', () => {
    render(
      <Page data-testid='page' gutter='2rem' maxWidth='1200px' style={{ rowGap: '3rem' }}>
        <p>Page content</p>
      </Page>,
    );
    const page = screen.getByTestId('page');
    expect(page.style.rowGap).toBe('3rem');
    expect(page.style.getPropertyValue('--page-gutter')).toBe('2rem');
    expect(page.style.getPropertyValue('--page-max-width')).toBe('1200px');
  });

  it('forwards the full prop surface of the div it wraps, the ref included', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Page data-role='page' data-testid='page' id='items-page' ref={ref}>
        <p>Page content</p>
      </Page>,
    );
    const page = screen.getByTestId('page');
    expect(page.id).toBe('items-page');
    expect(page.dataset.role).toBe('page');
    expect(ref.current).toBe(page);
  });
});
