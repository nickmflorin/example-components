import type { FC, ReactNode } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageHeading } from '../pages/PageHeading';

const TestEyebrow: FC = () => <nav aria-label='Breadcrumb' />;

describe('PageHeading', () => {
  it('renders its title as the page heading', () => {
    render(<PageHeading>Your items</PageHeading>);
    expect(screen.getByRole('heading', { name: 'Your items' })).toBeInTheDocument();
  });

  it('renders an eyebrow alongside the title it is given', () => {
    render(<PageHeading eyebrow='History'>Ada</PageHeading>);
    expect(screen.getByText('History')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ada' })).toBeInTheDocument();
  });

  it('leaves an eyebrow component to supply its own treatment', () => {
    render(<PageHeading eyebrow={<TestEyebrow />}>Ada</PageHeading>);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });

  it.each<[string, ReactNode]>([
    ['nothing at all', undefined],
    ['null', null],
    ['false', false],
    ['an empty string', ''],
  ])('renders nothing where the title is %s', (_label, children) => {
    render(<PageHeading eyebrow='History'>{children}</PageHeading>);
    expect(screen.queryByTestId('page-header-heading')).not.toBeInTheDocument();
  });

  it('renders nothing rather than an eyebrow standing on its own', () => {
    render(<PageHeading eyebrow='History' />);
    expect(screen.queryByText('History')).not.toBeInTheDocument();
  });
});
