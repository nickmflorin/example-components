import type { FC } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from '@/components/cards/Card';
import { CardCollapseButton } from '@/components/cards/CardCollapseButton';
import { CardTitle } from '@/components/cards/CardTitle';

const TitledCard: FC = () => (
  <Card isCollapsible>
    <CardTitle>Plans</CardTitle>
    <CardCollapseButton />
  </Card>
);

describe('CardTitle', () => {
  it('renders an h2 by default, keeping its children', () => {
    expect.hasAssertions();
    render(<CardTitle>My Title</CardTitle>);
    expect(screen.getByRole('heading', { level: 2, name: 'My Title' })).toBeInTheDocument();
  });

  it('has data-slot="card-title"', () => {
    expect.hasAssertions();
    render(<CardTitle>My Title</CardTitle>);
    expect(screen.getByRole('heading')).toHaveAttribute('data-slot', 'card-title');
  });

  it('renders the render element in place of the h2, keeping its children', () => {
    expect.hasAssertions();
    render(<CardTitle render={<h3>My Title</h3>}>My Title</CardTitle>);
    expect(screen.getByRole('heading', { level: 3, name: 'My Title' })).toHaveAttribute(
      'data-slot',
      'card-title',
    );
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  });

  it('merges the caller className last, after the header-scoped line-height classes', () => {
    expect.hasAssertions();
    render(<CardTitle className='extra-class'>My Title</CardTitle>);
    expect(screen.getByRole('heading')).toHaveClass(
      'font-semibold',
      'in-data-[slot=card-header]:leading-(--card-title-leading)',
      'in-data-[slot=card-header]:[&>*]:leading-(--card-title-leading)',
      'extra-class',
    );
  });

  it('inherits the header text size inside a card header', () => {
    expect.hasAssertions();
    render(<CardTitle>My Title</CardTitle>);
    expect(screen.getByRole('heading')).toHaveClass(
      'in-data-[slot=card-header]:text-[length:inherit]',
    );
  });

  it('lets the caller className beat a conflicting default', () => {
    expect.hasAssertions();
    render(<CardTitle className='font-normal'>My Title</CardTitle>);
    expect(screen.getByRole('heading')).toHaveClass('font-normal');
    expect(screen.getByRole('heading')).not.toHaveClass('font-semibold');
  });

  it('carries no id outside a Card', () => {
    expect.hasAssertions();
    render(<CardTitle>My Title</CardTitle>);
    expect(screen.getByRole('heading')).not.toHaveAttribute('id');
  });

  it('keeps a caller id outside a Card', () => {
    expect.hasAssertions();
    render(<CardTitle id='own-title'>My Title</CardTitle>);
    expect(screen.getByRole('heading')).toHaveAttribute('id', 'own-title');
  });

  it('keeps a caller id inside a Card that is not collapsible', () => {
    expect.hasAssertions();
    render(
      <Card>
        <CardTitle id='own-title'>Plans</CardTitle>
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'Plans' })).toHaveAttribute('id', 'own-title');
  });

  it("carries a collapsible Card's title id even when the caller passes an id", () => {
    expect.hasAssertions();
    render(
      <Card isCollapsible>
        <CardTitle id='own-title'>Plans</CardTitle>
        <CardCollapseButton />
      </Card>,
    );
    const { id } = screen.getByRole('heading', { name: 'Plans' });
    expect(id).not.toBe('own-title');
    expect(screen.getByRole('button', { name: 'Plans' })).toHaveAttribute('aria-labelledby', id);
  });

  it("carries the Card's title id inside a Card, which names the collapse button", () => {
    expect.hasAssertions();
    render(<TitledCard />);
    const { id } = screen.getByRole('heading', { name: 'Plans' });
    expect(id).not.toBe('');
    expect(screen.getByRole('button', { name: 'Plans' })).toHaveAttribute('aria-labelledby', id);
  });
});
