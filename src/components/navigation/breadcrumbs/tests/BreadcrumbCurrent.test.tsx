import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BreadcrumbCurrent } from '../BreadcrumbCurrent';

const TestBreadcrumbCurrent: FC = () => (
  <ol>
    <BreadcrumbCurrent>The Pragmatic Programmer</BreadcrumbCurrent>
  </ol>
);

describe('BreadcrumbCurrent', () => {
  it('marks the segment as the current page', () => {
    render(<TestBreadcrumbCurrent />);
    expect(screen.getByText('The Pragmatic Programmer')).toHaveAttribute('aria-current', 'page');
  });

  it('leaves the segment unlinked', () => {
    render(<TestBreadcrumbCurrent />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders as one segment of the list it sits in', () => {
    render(<TestBreadcrumbCurrent />);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});
