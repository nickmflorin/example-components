import { createRef } from 'react';

import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Page } from '../../../../src/components/layout/pages/Page';
import { PageContent } from '../../../../src/components/layout/pages/PageContent';
import { Panel } from '../../../../src/components/layout/sections/Panel';

const PaddingClass = /(^|:)p[a-z]?-/;

const Heights = { clientHeight: 100, scrollHeight: 100 };

const ResizeCallbacks = new Set<() => void>();

class StubResizeObserver {
  private readonly callback: () => void;

  constructor(callback: () => void) {
    this.callback = callback;
    ResizeCallbacks.add(callback);
  }

  disconnect(): void {
    ResizeCallbacks.delete(this.callback);
  }

  observe(): void {
    return undefined;
  }

  unobserve(): void {
    return undefined;
  }
}

const fireResize = (): void => {
  act(() => {
    ResizeCallbacks.forEach(callback => callback());
  });
};

describe('Panel', () => {
  beforeEach(() => {
    ResizeCallbacks.clear();
    Heights.clientHeight = 100;
    Heights.scrollHeight = 100;
    vi.stubGlobal('ResizeObserver', StubResizeObserver);
    Object.defineProperties(HTMLElement.prototype, {
      clientHeight: { configurable: true, get: () => Heights.clientHeight },
      scrollHeight: { configurable: true, get: () => Heights.scrollHeight },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, 'clientHeight');
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollHeight');
  });

  it('is the component PageContent names', () => {
    expect(PageContent).toBe(Panel);
  });

  it('grows to fill the space it is given and may shrink below its content', () => {
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    expect(screen.getByTestId('panel')).toHaveClass('flex', 'flex-col', 'grow', 'min-h-0');
  });

  it('scrolls its block axis and clips its inline one by default', () => {
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    expect(screen.getByTestId('panel')).toHaveClass('overflow-y-auto', 'overflow-x-hidden');
  });

  it('clips its inline axis alone when it does not scroll', () => {
    render(
      <Panel data-testid='panel' isScrollable={false}>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('overflow-x-clip');
    expect(panel).not.toHaveClass('overflow-y-auto');
    expect(panel).not.toHaveClass('overflow-hidden');
  });

  it('keeps its scrollbar clear of its content only while it scrolls', () => {
    render(
      <>
        <Panel data-testid='scrolling'>
          <p>Body</p>
        </Panel>
        <Panel data-testid='resting' isScrollable={false}>
          <p>Body</p>
        </Panel>
      </>,
    );
    expect(screen.getByTestId('scrolling')).toHaveClass('data-overflowing:pe-2');
    expect(screen.getByTestId('resting')).not.toHaveClass('data-overflowing:pe-2');
  });

  it('reserves no scrollbar gutter by default while it scrolls', () => {
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('data-overflowing:pe-2', 'overflow-y-auto');
    expect(panel).not.toHaveClass('[scrollbar-gutter:stable]');
    expect(panel).not.toHaveClass('pe-2');
  });

  it('reserves no scrollbar gutter by default while it clips', () => {
    render(
      <Panel data-testid='panel' isScrollable={false}>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('overflow-x-clip');
    for (const absent of ['[scrollbar-gutter:stable]', 'pe-2', 'overflow-y-hidden']) {
      expect(panel).not.toHaveClass(absent);
    }
  });

  it('reserves its scrollbar gutter and clearance at all times while it scrolls', () => {
    render(
      <Panel data-testid='panel' hasStableScrollbarGutter>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('[scrollbar-gutter:stable]', 'pe-2', 'overflow-y-auto');
    expect(panel).not.toHaveClass('data-overflowing:pe-2');
    expect(panel).not.toHaveClass('overflow-y-hidden');
  });

  it('reserves its scrollbar gutter and clearance while it clips, hiding its block axis', () => {
    render(
      <Panel data-testid='panel' hasStableScrollbarGutter isScrollable={false}>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('[scrollbar-gutter:stable]', 'pe-2', 'overflow-y-hidden');
    expect(panel).not.toHaveClass('overflow-y-auto');
  });

  it('never passes the stable gutter prop to the DOM as an attribute', () => {
    render(
      <Panel data-testid='panel' hasStableScrollbarGutter>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).not.toHaveAttribute('hasStableScrollbarGutter');
    expect(panel).not.toHaveAttribute('hasstablescrollbargutter');
  });

  it('carries no padding when it does not scroll', () => {
    render(
      <Panel data-testid='panel' isScrollable={false}>
        <p>Body</p>
      </Panel>,
    );
    const classes = screen.getByTestId('panel').className.split(' ');
    expect(classes.filter(entry => PaddingClass.test(entry))).toStrictEqual([]);
  });

  it('takes no page gutter and is no page scroller outside a Page', () => {
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).not.toHaveAttribute('data-page-scroller');
    expect(panel).not.toHaveClass('pb-(--page-gutter-block,var(--page-gutter,1.5rem))');
  });

  it('never scrolls itself inside a scrollable Page, even when passed isScrollable', () => {
    render(
      <Page isScrollable>
        <Panel data-testid='panel' isScrollable>
          <p>Body</p>
        </Panel>
      </Page>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('overflow-x-clip');
    expect(panel).not.toHaveClass('overflow-y-auto');
    expect(panel).not.toHaveClass('data-overflowing:pe-2');
  });

  it('honours its own isScrollable inside a Page that does not scroll', () => {
    render(
      <Page>
        <Panel data-testid='panel'>
          <p>Body</p>
        </Panel>
      </Page>,
    );
    expect(screen.getByTestId('panel')).toHaveClass('overflow-y-auto', 'data-overflowing:pe-2');
  });

  it('keeps its overflow ahead of a caller class, and still takes other caller classes', () => {
    render(
      <Panel className='overflow-y-hidden rounded-lg' data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveClass('overflow-y-auto', 'rounded-lg');
    expect(panel).not.toHaveClass('overflow-y-hidden');
  });

  it('marks itself overflowing while its content is taller than it is', () => {
    Heights.scrollHeight = 250;
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    fireResize();
    expect(screen.getByTestId('panel')).toHaveAttribute('data-overflowing', 'true');
  });

  it('carries no overflowing mark while its content fits', () => {
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    fireResize();
    expect(screen.getByTestId('panel')).not.toHaveAttribute('data-overflowing');
  });

  it('drops the overflowing mark once its content fits again', () => {
    Heights.scrollHeight = 250;
    render(
      <Panel data-testid='panel'>
        <p>Body</p>
      </Panel>,
    );
    fireResize();
    Heights.scrollHeight = 80;
    fireResize();
    expect(screen.getByTestId('panel')).not.toHaveAttribute('data-overflowing');
  });

  it('is marked overflowing only as a scroll container, never when it clips', () => {
    Heights.scrollHeight = 250;
    render(
      <Panel data-testid='panel' isScrollable={false}>
        <p>Body</p>
      </Panel>,
    );
    fireResize();
    expect(screen.getByTestId('panel')).not.toHaveAttribute('data-overflowing');
  });

  it('is never marked overflowing inside a scrollable Page, where the Page scrolls', () => {
    Heights.scrollHeight = 250;
    render(
      <Page isScrollable>
        <Panel data-testid='panel' isScrollable>
          <p>Body</p>
        </Panel>
      </Page>,
    );
    fireResize();
    expect(screen.getByTestId('panel')).not.toHaveAttribute('data-overflowing');
  });

  it('forwards the full prop surface of the div it wraps, the ref included', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Panel data-testid='panel' id='items-panel' ref={ref}>
        <p>Body</p>
      </Panel>,
    );
    const panel = screen.getByTestId('panel');
    expect(panel).toHaveAttribute('id', 'items-panel');
    expect(ref.current).toBe(panel);
  });
});
