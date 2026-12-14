import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BreadcrumbCurrent } from '../../navigation/breadcrumbs/BreadcrumbCurrent';
import { BreadcrumbItem } from '../../navigation/breadcrumbs/BreadcrumbItem';
import { PageTrail } from '../pages/PageTrail';
import { PageKickerClassNames } from '../pages/style';

const TestPageTrail: FC = () => (
  <PageTrail aria-label='Breadcrumb'>
    <BreadcrumbItem>
      <a href='/history'>History</a>
    </BreadcrumbItem>
    <BreadcrumbCurrent>Ada</BreadcrumbCurrent>
  </PageTrail>
);

describe('PageTrail', () => {
  it('announces a navigation landmark under the name it is given', () => {
    render(<TestPageTrail />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });

  it('renders one list item per segment', () => {
    render(<TestPageTrail />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('carries the kicker treatment the eyebrow beside it carries', () => {
    render(<TestPageTrail />);
    expect(screen.getByRole('navigation')).toHaveClass(PageKickerClassNames);
  });

  it('keeps a caller class alongside its own treatment', () => {
    render(
      <PageTrail aria-label='Breadcrumb' className='mt-2'>
        <BreadcrumbCurrent>Ada</BreadcrumbCurrent>
      </PageTrail>,
    );
    expect(screen.getByRole('navigation')).toHaveClass('mt-2', 'uppercase');
  });
});
