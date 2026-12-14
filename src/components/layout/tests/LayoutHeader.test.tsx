import type { ReactNode } from 'react';
import { createRef } from 'react';

import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LayoutHeader } from '../header/LayoutHeader';

const stubReducedMotion = (matches: boolean): void => {
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      Object.assign(new EventTarget(), {
        addListener: () => undefined,
        matches,
        media: query,
        onchange: null,
        removeListener: () => undefined,
      }),
  );
};

describe('LayoutHeader reading the reduced-motion accommodation', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each<[string, boolean]>([
    ['honours it when the reader asked for less motion', true],
    ['animates normally when they did not', false],
  ])('%s', (_label, isReduced) => {
    stubReducedMotion(isReduced);
    render(
      <LayoutHeader
        brand={<span>Brand</span>}
        data-testid='header'
        leading={<button type='button'>Open sections</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'Open sections' })).toBeInTheDocument();
  });

  it('still renders the leading control under the accommodation, rather than dropping it', () => {
    expect.assertions(2);
    stubReducedMotion(true);
    render(
      <LayoutHeader
        brand={<span>Brand</span>}
        data-testid='header'
        leading={<button type='button'>Open sections</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'Open sections' })).toBeInTheDocument();
    expect(screen.getByText('Brand')).toBeInTheDocument();
  });
});

describe('LayoutHeader', () => {
  it('renders a header element identified as the layout-header slot', () => {
    render(<LayoutHeader data-testid='header' />);
    const header = screen.getByTestId('header');
    expect(header.tagName).toBe('HEADER');
    expect(header.dataset.slot).toBe('layout-header');
  });

  it('renders nothing at the leading edge when the surface declares none', () => {
    expect.assertions(1);
    render(<LayoutHeader brand={<span>Brand</span>} data-testid='header' />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('keys the brand on what a surface supplies rather than on the control it renders', () => {
    expect.assertions(1);
    render(
      <LayoutHeader
        brand={<span>Brand</span>}
        data-testid='header'
        leading={<button type='button'>Open sections</button>}
        leadingLayoutKey='tablet-sm'
      />,
    );
    expect(screen.getByText('Brand')).toBeInTheDocument();
  });

  it('places the leading content before the brand, so the control precedes the wordmark', () => {
    expect.assertions(1);
    render(
      <LayoutHeader
        brand={<span>Brand</span>}
        data-testid='header'
        leading={<button type='button'>Open sections</button>}
      />,
    );
    expect(
      screen
        .getByRole('button', { name: 'Open sections' })
        .compareDocumentPosition(screen.getByText('Brand')) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it.each<[string, ReactNode, string]>([
    ['no control precedes the brand', undefined, 'pl-4'],
    ['a control stands at the leading edge', <button key='open' type='button' />, 'pl-2'],
  ])('insets the leading edge for %s', (_label, leading, expected) => {
    expect.assertions(1);
    render(<LayoutHeader brand={<span>Brand</span>} data-testid='header' leading={leading} />);
    expect(screen.getByTestId('header')).toHaveClass(expected);
  });

  it('holds the wider inset at the trailing edge, whatever stands at the leading one', () => {
    expect.assertions(1);
    render(
      <LayoutHeader
        brand={<span>Brand</span>}
        data-testid='header'
        leading={<button type='button' />}
      />,
    );
    expect(screen.getByTestId('header')).toHaveClass('pr-4');
  });

  it('renders the brand, then the actions, in that order', () => {
    render(
      <LayoutHeader
        actions={[
          <button key='save' type='button'>
            Save
          </button>,
        ]}
        brand={<span>Brand</span>}
        data-testid='header'
      />,
    );
    expect(screen.getByTestId('header').textContent).toBe('BrandSave');
  });

  it('right-aligns the actions bar and renders the actions inside it', () => {
    render(
      <LayoutHeader
        actions={[
          <button key='save' type='button'>
            Save
          </button>,
        ]}
        data-testid='header'
      />,
    );
    expect(screen.getByText('Save', { selector: '.ml-auto > *' })).toBeInTheDocument();
  });

  it('keeps only the renderable entries of a mixed actions array', () => {
    render(
      <LayoutHeader
        actions={[
          null,
          <button key='save' type='button'>
            Save
          </button>,
          '  ',
          false,
        ]}
        data-testid='header'
      />,
    );
    expect(screen.getByText('Save', { selector: '.ml-auto > *' })).toBeInTheDocument();
    expect(screen.getByTestId('header').textContent).toBe('Save');
  });

  it.each<[string, readonly ReactNode[] | undefined]>([
    ['omitted entirely', undefined],
    ['an empty array', []],
    ['an array of nulls', [null, null]],
    ['an array of false values', [false, false]],
    ['an array of blank strings', ['', '   ']],
    ['an array mixing null, false and blank strings', [null, false, '  ', undefined]],
  ])('renders no actions bar when the actions are %s', (_label, actions) => {
    render(<LayoutHeader actions={actions} brand={<span>Brand</span>} data-testid='header' />);
    expect(
      screen.getByText('Brand', {
        selector:
          '[data-slot="layout-header-leading-row"]:last-child > ' +
          '[data-slot="layout-header-brand"] > *',
      }),
    ).toBeInTheDocument();
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(<LayoutHeader className='px-8' data-testid='header' />);
    const header = screen.getByTestId('header');
    expect(header).toHaveClass('px-8', 'bg-surface-raised');
    expect(header).not.toHaveClass('px-5');
  });

  it('pins the bar to 60px when no height is given', () => {
    expect.assertions(1);
    render(<LayoutHeader data-testid='header' />);
    expect(screen.getByTestId('header')).toHaveStyle({ height: '60px' });
  });

  it.each<[string, `${number}px` | number, string]>([
    ['a number, as pixels', 48, '48px'],
    ['a pixel string, verbatim', '52px', '52px'],
  ])('writes a given height inline from %s', (_label, height, expected) => {
    expect.assertions(1);
    render(<LayoutHeader data-testid='header' height={height} />);
    expect(screen.getByTestId('header')).toHaveStyle({ height: expected });
  });

  it('merges brandClassName onto the box holding the brand, which stretches to the bar', () => {
    expect.assertions(1);
    render(<LayoutHeader brand={<span>Brand</span>} brandClassName='grow' data-testid='header' />);
    expect(
      screen.getByText('Brand', {
        selector: '[data-slot="layout-header-brand"].self-stretch.grow > *',
      }),
    ).toBeInTheDocument();
  });

  it(
    'stretches the row holding the leading control and the brand to the bar, so the brand keeps ' +
      'one height whether or not the control is shown',
    () => {
      expect.assertions(1);
      render(
        <LayoutHeader
          brand={<span>Brand</span>}
          data-testid='header'
          leading={<button type='button' />}
        />,
      );
      expect(
        screen.getByText('Brand', {
          selector:
            '[data-slot="layout-header-leading-row"].self-stretch > ' +
            '[data-slot="layout-header-brand"] > *',
        }),
      ).toBeInTheDocument();
    },
  );

  it('forwards the full prop surface of the header it wraps, the ref included', () => {
    const ref = createRef<HTMLElement>();
    render(<LayoutHeader aria-label='Application header' id='app-header' ref={ref} />);
    const header = screen.getByRole('banner', { name: 'Application header' });
    expect(header.id).toBe('app-header');
    expect(ref.current).toBe(header);
  });
});
