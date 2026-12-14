import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageTitle } from '../pages/PageTitle';

const TitleClasses = 'text-page-title leading-tight font-bold tracking-[-0.01em]';

describe('PageTitle', () => {
  it('renders a level-one heading at the page title scale', () => {
    render(<PageTitle>Your items</PageTitle>);
    const title = screen.getByRole('heading', { level: 1 });
    expect(title).toHaveTextContent('Your items');
    expect(title.className).toBe(TitleClasses);
  });

  it('sizes through one utility, so its own step is absent from the class list', () => {
    expect.assertions(2);
    render(<PageTitle>Your items</PageTitle>);
    const title = screen.getByRole('heading', { level: 1 });
    expect(title).toHaveClass('text-page-title');
    expect(title).not.toHaveClass('text-2xl');
  });

  it('carries no responsive class of its own, since the stylesheet holds the step', () => {
    expect.assertions(1);
    render(<PageTitle>Your items</PageTitle>);
    const responsive = screen
      .getByRole('heading', { level: 1 })
      .className.split(' ')
      .filter(entry => entry.includes(':'));
    expect(responsive).toStrictEqual([]);
  });

  it('merges a consumer className over its defaults rather than behind them', () => {
    render(<PageTitle className='font-semibold'>Your items</PageTitle>);
    const classes = screen.getByRole('heading', { level: 1 }).className.split(' ');
    expect(classes).toContain('font-semibold');
    expect(classes).not.toContain('font-bold');
  });
});
