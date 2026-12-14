import type { FC } from 'react';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { PagerLabels, PagerProps } from '../Pager';

import { Pager } from '../Pager';

const Labels: PagerLabels = {
  next: 'Forward',
  nextLabel: 'Go to the next page of items',
  pageLabel: page => `Items page ${page}`,
  previous: 'Back',
  previousLabel: 'Go to the previous page of items',
};

const pathHref = (page: number): string => `/items?page=${page}`;

type TestPagerProps = Omit<PagerProps, 'hrefFor' | 'labels'> & Partial<Pick<PagerProps, 'hrefFor'>>;

const TestPager: FC<TestPagerProps> = ({ hrefFor = pathHref, ...props }) => (
  <Pager {...props} hrefFor={hrefFor} labels={Labels} />
);

describe('Pager', () => {
  it.each<[string, number]>([
    ['an empty set', 0],
    ['a set that fits one page', 1],
  ])('renders both steps disabled for %s', (_label, pageCount) => {
    render(<TestPager page={1} pageCount={pageCount} />);
    const previous = screen.getByLabelText(Labels.previousLabel);
    const next = screen.getByLabelText(Labels.nextLabel);
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).not.toHaveAttribute('href');
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).not.toHaveAttribute('href');
  });

  it.each<[string, number]>([
    ['an empty set', 0],
    ['a set that fits one page', 1],
  ])('renders a single active page link for %s', (_label, pageCount) => {
    render(<TestPager page={1} pageCount={pageCount} />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Items page 1' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it.each<[string, number, string, string]>([
    ['the first page', 1, Labels.previousLabel, Labels.nextLabel],
    ['the last page', 3, Labels.nextLabel, Labels.previousLabel],
  ])(
    'disables the step past the end and links the other on %s',
    (_label, page, disabledLabel, linkedLabel) => {
      render(<TestPager page={page} pageCount={3} />);
      expect(screen.queryByRole('link', { name: disabledLabel })).not.toBeInTheDocument();
      expect(screen.getByLabelText(disabledLabel)).toHaveAttribute('aria-disabled', 'true');
      const linked = screen.getByRole('link', { name: linkedLabel });
      expect(linked).toHaveAttribute('href', pathHref(2));
      expect(linked).not.toHaveAttribute('aria-disabled');
    },
  );

  it('links both steps to the neighbouring pages from an interior page', () => {
    render(<TestPager page={5} pageCount={10} />);
    const previous = screen.getByRole('link', { name: Labels.previousLabel });
    const next = screen.getByRole('link', { name: Labels.nextLabel });
    expect(previous).toHaveAttribute('href', pathHref(4));
    expect(within(previous).getByText('Back')).toBeInTheDocument();
    expect(next).toHaveAttribute('href', pathHref(6));
    expect(within(next).getByText('Forward')).toBeInTheDocument();
  });

  it('marks only the current page as current', () => {
    render(<TestPager page={5} pageCount={10} />);
    expect(screen.getByRole('link', { name: 'Items page 5' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Items page 4' })).not.toHaveAttribute(
      'aria-current',
    );
    expect(screen.getByRole('link', { name: 'Items page 6' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it.each<[string, number, number, readonly number[], number]>([
    ['a set short enough to show whole', 2, 3, [1, 2, 3], 0],
    ['the first page of a long set', 1, 10, [1, 2, 10], 1],
    ['an interior page of a long set', 5, 10, [1, 4, 5, 6, 10], 2],
  ])(
    'renders the page window for %s, with an ellipsis for each gap',
    (_label, page, pageCount, pages, gapCount) => {
      render(<TestPager page={page} pageCount={pageCount} />);
      const pageLinks = screen.getAllByRole('link', { name: /^Items page \d+$/ });
      expect(pageLinks.map(link => link.getAttribute('aria-label'))).toStrictEqual(
        pages.map(Labels.pageLabel),
      );
      expect(pageLinks.map(link => link.getAttribute('href'))).toStrictEqual(pages.map(pathHref));
      expect(screen.queryAllByText('More pages')).toHaveLength(gapCount);
    },
  );

  it('writes a destination given by its parts into each href', () => {
    render(<TestPager hrefFor={page => ({ search: `page=${page}` })} page={2} pageCount={3} />);
    expect(screen.getByRole('link', { name: Labels.previousLabel })).toHaveAttribute(
      'href',
      '?page=1',
    );
    expect(screen.getByRole('link', { name: 'Items page 3' })).toHaveAttribute('href', '?page=3');
    expect(screen.getByRole('link', { name: Labels.nextLabel })).toHaveAttribute('href', '?page=3');
  });

  it('forwards its remaining props to the navigation landmark', () => {
    render(<TestPager aria-label='Item pages' page={1} pageCount={3} />);
    expect(screen.getByRole('navigation', { name: 'Item pages' })).toBeInTheDocument();
  });
});
