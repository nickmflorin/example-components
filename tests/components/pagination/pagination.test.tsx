import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../../../src/shadcn/pagination';

describe('Pagination', () => {
  it('renders a labelled navigation with data-slot and merged className', () => {
    render(<Pagination className='extra' />);
    const nav = screen.getByRole('navigation', { name: 'pagination' });
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveAttribute('data-slot', 'pagination');
    expect(nav.className).toContain('extra');
  });

  it('paginationContent renders a ul with data-slot', () => {
    render(<PaginationContent className='c' data-testid='content' />);
    const ul = screen.getByTestId('content');
    expect(ul.tagName).toBe('UL');
    expect(ul).toHaveAttribute('data-slot', 'pagination-content');
    expect(ul.className).toContain('c');
  });

  it('paginationItem renders an li with data-slot', () => {
    render(<PaginationItem data-testid='item' />);
    const li = screen.getByTestId('item');
    expect(li.tagName).toBe('LI');
    expect(li).toHaveAttribute('data-slot', 'pagination-item');
  });

  it('paginationLink marks the active page with aria-current and data-active', () => {
    render(
      <PaginationLink href='#' isActive>
        2
      </PaginationLink>,
    );
    const link = screen.getByRole('link', { name: '2' });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-active', 'true');
    expect(link).toHaveAttribute('data-slot', 'pagination-link');
  });

  it('paginationLink leaves aria-current unset when inactive', () => {
    render(
      <PaginationLink className='x' href='#'>
        3
      </PaginationLink>,
    );
    const link = screen.getByRole('link', { name: '3' });
    expect(link).not.toHaveAttribute('aria-current');
    expect(link).not.toHaveAttribute('data-active');
    expect(link.className).toContain('x');
  });

  it('paginationLink merges its attributes onto the caller element under asChild', () => {
    render(
      <PaginationLink asChild isActive>
        <a href='/items?page=2'>2</a>
      </PaginationLink>,
    );
    const link = screen.getByRole('link', { name: '2' });
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(link).toHaveAttribute('href', '/items?page=2');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-slot', 'pagination-link');
  });

  it.each<[string, typeof PaginationNext, string]>([
    ['paginationPrevious', PaginationPrevious, 'Previous'],
    ['paginationNext', PaginationNext, 'Next'],
  ])('%s renders caller-supplied content in place of the default', (_label, Control, fallback) => {
    render(<Control href='#'>Custom step</Control>);
    expect(screen.getByText('Custom step')).toBeInTheDocument();
    expect(screen.queryByText(fallback)).not.toBeInTheDocument();
  });

  it('paginationPrevious renders the labelled control', () => {
    render(<PaginationPrevious href='#' />);
    expect(screen.getByRole('link', { name: 'Go to previous page' })).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeInTheDocument();
  });

  it('paginationNext renders the labelled control', () => {
    render(<PaginationNext href='#' />);
    expect(screen.getByRole('link', { name: 'Go to next page' })).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
  });

  it('paginationEllipsis renders the more-pages affordance', () => {
    render(<PaginationEllipsis className='e' data-testid='ellipsis' />);
    const span = screen.getByTestId('ellipsis');
    expect(span).toHaveAttribute('data-slot', 'pagination-ellipsis');
    expect(span.className).toContain('e');
    expect(screen.getByText('More pages')).toBeInTheDocument();
  });
});
