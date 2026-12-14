import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CardFooter } from '@/components/cards/CardFooter';

describe('CardFooter', () => {
  it('has data-slot="card-footer"', () => {
    expect.hasAssertions();
    render(<CardFooter data-testid='root'>foot</CardFooter>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-footer');
  });

  it('renders its base classes', () => {
    expect.hasAssertions();
    render(<CardFooter data-testid='root'>foot</CardFooter>);
    expect(screen.getByTestId('root')).toHaveClass(
      'flex',
      'items-center',
      'px-(--card-padding-x)',
      'pb-(--card-padding-y)',
    );
  });

  it('merges the caller className with its own', () => {
    expect.hasAssertions();
    render(
      <CardFooter className='extra-class' data-testid='root'>
        foot
      </CardFooter>,
    );
    expect(screen.getByTestId('root')).toHaveClass('extra-class', 'flex', 'items-center');
  });

  it('lets the caller className beat a conflicting default', () => {
    expect.hasAssertions();
    render(
      <CardFooter className='px-2' data-testid='root'>
        foot
      </CardFooter>,
    );
    expect(screen.getByTestId('root')).toHaveClass('px-2');
    expect(screen.getByTestId('root')).not.toHaveClass('px-(--card-padding-x)');
  });

  it.each<[string, string]>([
    ['aria-label', 'footer actions'],
    ['id', 'footer'],
    ['title', 'the footer'],
  ])('passes the %s prop through to the element', (name, value) => {
    expect.hasAssertions();
    render(
      <CardFooter data-testid='root' {...{ [name]: value }}>
        foot
      </CardFooter>,
    );
    expect(screen.getByTestId('root')).toHaveAttribute(name, value);
  });

  it('renders its children inside the element', () => {
    expect.hasAssertions();
    render(
      <CardFooter data-testid='root'>
        <button type='button'>Save</button>
      </CardFooter>,
    );
    expect(screen.getByTestId('root')).toContainElement(
      screen.getByRole('button', { name: 'Save' }),
    );
  });
});
