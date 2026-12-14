import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BreadcrumbItem } from '../BreadcrumbItem';

const TestBreadcrumbItems: FC = () => (
  <ol>
    <BreadcrumbItem>
      <a href='/library'>Library</a>
    </BreadcrumbItem>
    <BreadcrumbItem>
      <a href='/library/reading'>Reading</a>
    </BreadcrumbItem>
  </ol>
);

describe('BreadcrumbItem', () => {
  it('renders one list item per segment, so separators do not inflate the count', () => {
    render(<TestBreadcrumbItems />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it.each<[string, string]>([
    ['Library', '/library'],
    ['Reading', '/library/reading'],
  ])('leaves the link it was given reachable as %s', (name, href) => {
    render(<TestBreadcrumbItems />);
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
  });
});
