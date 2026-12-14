import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BreadcrumbItem } from '../BreadcrumbItem';
import { Breadcrumbs } from '../Breadcrumbs';

const TestBreadcrumbs: FC = () => (
  <Breadcrumbs aria-label='Breadcrumb'>
    <BreadcrumbItem>
      <a href='/library'>Library</a>
    </BreadcrumbItem>
    <BreadcrumbItem>
      <a href='/library/reading'>Reading</a>
    </BreadcrumbItem>
  </Breadcrumbs>
);

describe('Breadcrumbs', () => {
  it('announces a navigation landmark under the name it is given', () => {
    render(<TestBreadcrumbs />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });

  it('renders its segments as a list', () => {
    render(<TestBreadcrumbs />);
    expect(screen.getByRole('list')).toBeInTheDocument();
  });
});
