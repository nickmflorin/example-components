import type { FC, ReactElement } from 'react';
import { createRef, Fragment } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Main } from '../../../src/components/layout/frame/Main';
import { Page } from '../../../src/components/layout/pages/Page';
import { PageHeader } from '../../../src/components/layout/pages/PageHeader';
import { PageTitle } from '../../../src/components/layout/pages/PageTitle';
import { PageTitleAccent } from '../../../src/components/layout/pages/PageTitleAccent';
import { markPhrasingContent } from '../../../src/lib';

const CustomTitle: FC = () => <h2>Custom heading</h2>;

type PhrasingTitleProps =
  | { readonly asChild: true; readonly children: ReactElement }
  | { readonly asChild?: false; readonly children?: never };

const PhrasingTitle: FC<PhrasingTitleProps> = ({ asChild, children }) =>
  asChild ? children : <span>Your items</span>;

markPhrasingContent(PhrasingTitle);

const EmptyTitle = '';

const gapValues = (classes: string): number[] =>
  classes
    .split(' ')
    .filter(entry => entry.includes('gap-'))
    .map(entry => Number.parseFloat(entry.split('gap-').at(1) ?? ''));

describe('PageHeader', () => {
  describe('wrapping the title slot', () => {
    it('wraps a bare string into a level-one heading', () => {
      render(<PageHeader>Your items</PageHeader>);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your items');
    });

    it('wraps a phrasing element into a level-one heading', () => {
      render(
        <PageHeader>
          <span>Your items</span>
        </PageHeader>,
      );
      const title = screen.getByRole('heading', { level: 1 });
      expect(title).toContainElement(screen.getByText('Your items'));
    });

    it('wraps an array of mixed content into a level-one heading', () => {
      render(
        <PageHeader>
          Meet Our <PageTitleAccent>Items</PageTitleAccent>
        </PageHeader>,
      );
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Meet Our Items');
    });

    it('wraps a fragment into a level-one heading', () => {
      render(
        <PageHeader>
          <>
            Meet <PageTitleAccent>Items</PageTitleAccent>
          </>
        </PageHeader>,
      );
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Meet Items');
    });

    it('wraps a lone PageTitleAccent into a level-one heading, since it renders a span', () => {
      render(
        <PageHeader>
          <PageTitleAccent>Items</PageTitleAccent>
        </PageHeader>,
      );
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Items');
    });

    it('leaves an array holding an h2 alone rather than nesting it inside an h1', () => {
      render(
        <PageHeader>
          <h2>Your items</h2>
          <p>Everyone you have sat with.</p>
        </PageHeader>,
      );
      expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Your items');
    });

    it('leaves a fragment holding an h2 alone rather than nesting it inside an h1', () => {
      render(
        <PageHeader>
          <>
            Team <h2>Your items</h2>
          </>
        </PageHeader>,
      );
      expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Your items');
    });

    it('does not double-wrap an explicit PageTitle', () => {
      render(
        <PageHeader>
          <PageTitle>Your items</PageTitle>
        </PageHeader>,
      );
      const headings = screen.getAllByRole('heading');
      expect(headings).toHaveLength(1);
      expect(headings.at(0)?.tagName).toBe('H1');
    });

    it('leaves an h2 alone rather than nesting it inside an h1', () => {
      render(
        <PageHeader>
          <h2>Your items</h2>
        </PageHeader>,
      );
      expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    });

    it('leaves a custom component alone because its output cannot be inspected', () => {
      render(
        <PageHeader>
          <CustomTitle />
        </PageHeader>,
      );
      expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Custom heading');
    });

    it.each<[string, ReactElement]>([
      ['a component marked as phrasing content', <PhrasingTitle key='marked' />],
      [
        'a marked component rendering a phrasing child in its place',
        <PhrasingTitle asChild key='phrasing-child'>
          <span>Your items</span>
        </PhrasingTitle>,
      ],
      [
        'a fragment holding a marked component',
        <Fragment key='fragment'>
          <PhrasingTitle />
        </Fragment>,
      ],
    ])('wraps %s into a level-one heading', (_label, title) => {
      render(<PageHeader>{title}</PageHeader>);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your items');
    });

    it('leaves a marked component rendering an h2 in its place unwrapped', () => {
      render(
        <PageHeader>
          <PhrasingTitle asChild>
            <h2>Your items</h2>
          </PhrasingTitle>
        </PageHeader>,
      );
      expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
      expect(screen.getAllByRole('heading')).toHaveLength(1);
    });
  });

  describe('deciding whether a slot renders at all', () => {
    it('renders 0 as a title', () => {
      render(<PageHeader>{0}</PageHeader>);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('0');
    });

    it.each<{ readonly label: string; readonly title: string }>([
      { label: 'an empty string', title: '' },
      { label: 'a whitespace-only string', title: '   ' },
    ])('draws no heading when the title is $label', ({ title }) => {
      const { container } = render(<PageHeader>{title}</PageHeader>);
      expect(screen.queryByRole('heading')).toBeNull();
      expect(container).toBeEmptyDOMElement();
    });

    it('draws no heading for a fragment whose only child is an empty string', () => {
      const emptyTitle = '';
      const emptyStringFragment = <>{emptyTitle}</>;
      const { container } = render(<PageHeader>{emptyStringFragment}</PageHeader>);
      expect(screen.queryByRole('heading')).toBeNull();
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe('spacing the column', () => {
    it('opens the gap beneath the heading only once there is room', () => {
      expect.assertions(2);
      render(
        <PageHeader description='Everyone you have sat with.' eyebrow='Our network'>
          Your items
        </PageHeader>,
      );
      const gaps = screen
        .getByTestId('page-header-column')
        .className.split(' ')
        .filter(entry => entry.includes('gap-'));
      expect(gaps).toStrictEqual(['gap-1', 'lg:gap-1.5']);
      expect(gaps.at(0)).not.toContain(':');
    });

    it('opens the gap beneath the heading wider than the one inside it, once there is room', () => {
      expect.assertions(1);
      render(
        <PageHeader description='Everyone you have sat with.' eyebrow='Our network'>
          Your items
        </PageHeader>,
      );
      const headingGaps = gapValues(screen.getByTestId('page-header-heading').className);
      const columnGaps = gapValues(screen.getByTestId('page-header-column').className);
      expect(columnGaps.at(-1)).toBeGreaterThan(Math.max(...headingGaps));
    });

    it('never lets the heading open wider than the gap beneath it, at any step', () => {
      expect.assertions(1);
      render(
        <PageHeader description='Everyone you have sat with.' eyebrow='Our network'>
          Your items
        </PageHeader>,
      );
      const headingGaps = gapValues(screen.getByTestId('page-header-heading').className);
      const columnGaps = gapValues(screen.getByTestId('page-header-column').className);
      expect(columnGaps.every(column => Math.max(...headingGaps) <= column)).toBe(true);
    });

    it('groups the kicker with the title, not with the supporting line', () => {
      expect.assertions(2);
      render(
        <PageHeader description='Everyone you have sat with.' eyebrow='Our network'>
          Your items
        </PageHeader>,
      );
      const heading = screen.getByTestId('page-header-heading');
      expect(heading).toContainElement(screen.getByText('Our network'));
      expect(heading).not.toContainElement(screen.getByText('Everyone you have sat with.'));
    });

    it('draws no heading group when the column holds only a supporting line', () => {
      expect.assertions(2);
      render(<PageHeader description='Everyone you have sat with.' />);
      expect(screen.queryByTestId('page-header-heading')).toBeNull();
      expect(screen.getByTestId('page-header-column')).toContainElement(
        screen.getByText('Everyone you have sat with.'),
      );
    });
  });

  describe('the eyebrow slot', () => {
    it('draws the kicker above the title it introduces', () => {
      render(<PageHeader eyebrow='Our network'>Your items</PageHeader>);
      expect(
        screen
          .getByText('Our network')
          .compareDocumentPosition(screen.getByRole('heading', { level: 1 })) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it('draws no kicker without a title, because it would be read as the heading', () => {
      const { container } = render(<PageHeader eyebrow='Our network' />);
      expect(screen.queryByText('Our network')).toBeNull();
      expect(container).toBeEmptyDOMElement();
    });

    it('draws no kicker when the title renders nothing, only the supporting line', () => {
      expect.assertions(2);
      render(
        <PageHeader description='Everyone you have sat with.' eyebrow='Our network'>
          {EmptyTitle}
        </PageHeader>,
      );
      expect(screen.queryByText('Our network')).toBeNull();
      expect(screen.getByText('Everyone you have sat with.')).toBeInTheDocument();
    });

    it('draws no kicker beside actions alone, which are not a heading to introduce', () => {
      expect.assertions(2);
      render(<PageHeader actions={<button type='button'>Add</button>} eyebrow='Our network' />);
      expect(screen.queryByText('Our network')).toBeNull();
      expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
    });
  });

  describe('the actions slot', () => {
    it('renders actions alone right-aligned, with no title column beside them', () => {
      render(<PageHeader actions={<button type='button'>Add item</button>} />);
      expect(screen.queryByTestId('page-header-column')).toBeNull();
      const actions = screen.getByTestId('page-header-actions');
      expect(actions.className.split(' ')).toContain('ml-auto');
      expect(actions).toContainElement(screen.getByRole('button', { name: 'Add item' }));
    });
  });

  it('renders its header inside the main landmark, where it is no document banner', () => {
    /* A `header` maps to the banner role only without an `article`, `aside`, `main`, `nav` or
       `section` ancestor, so descent from `main` is what is asserted; `dom-accessibility-api` does
       not implement that scoping, so the role itself is not queried. */
    render(
      <Main>
        <Page>
          <PageHeader data-testid='page-header'>Your items</PageHeader>
        </Page>
      </Main>,
    );
    const header = screen.getByTestId('page-header');
    expect(header.tagName).toBe('HEADER');
    expect(screen.getByRole('main')).toContainElement(header);
  });

  it('clears a page scrollbar only where its page holds one, never unconditionally', () => {
    render(<PageHeader data-testid='page-header'>Your items</PageHeader>);
    const header = screen.getByTestId('page-header');
    expect(header).toHaveClass('[[data-page]:has([data-page-scroller][data-overflowing])_&]:pe-2');
    expect(header).not.toHaveClass('pe-2');
  });

  it('renders nothing at all when every slot is absent', () => {
    const { container } = render(<PageHeader />);
    expect(container).toBeEmptyDOMElement();
  });

  it('forwards the full prop surface of the header it wraps, the ref included', () => {
    const ref = createRef<HTMLElement>();
    render(
      <PageHeader data-role='page-header' data-testid='page-header' id='items-header' ref={ref}>
        Your items
      </PageHeader>,
    );
    const header = screen.getByTestId('page-header');
    expect(header.tagName).toBe('HEADER');
    expect(header.id).toBe('items-header');
    expect(header.dataset.role).toBe('page-header');
    expect(ref.current).toBe(header);
  });
});
