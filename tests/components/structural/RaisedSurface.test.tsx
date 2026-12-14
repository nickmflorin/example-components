import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RaisedSurface } from '../../../src/components/structural';

describe('RaisedSurface', () => {
  it('renders a div carrying the raised-surface class and slot', () => {
    render(<RaisedSurface data-testid='surface'>content</RaisedSurface>);
    expect(screen.getByTestId('surface').tagName).toBe('DIV');
    expect(screen.getByTestId('surface')).toHaveClass('raised-surface');
    expect(screen.getByTestId('surface')).toHaveAttribute('data-slot', 'raised-surface');
    expect(screen.getByTestId('surface')).toHaveTextContent('content');
  });

  it('merges the caller className beside raised-surface', () => {
    render(<RaisedSurface className='px-3 extra' data-testid='surface' />);
    expect(screen.getByTestId('surface')).toHaveClass('raised-surface', 'px-3', 'extra');
  });

  it('spreads other props onto the element', () => {
    render(<RaisedSurface aria-label='Card' data-testid='surface' id='card' />);
    expect(screen.getByTestId('surface')).toHaveAttribute('aria-label', 'Card');
    expect(screen.getByTestId('surface')).toHaveAttribute('id', 'card');
  });

  it('renders the element given as render with the same classes, slot and props', () => {
    render(
      <RaisedSurface
        aria-label='Card'
        className='extra'
        data-testid='surface'
        render={<section />}
      />,
    );
    expect(screen.getByTestId('surface').tagName).toBe('SECTION');
    expect(screen.getByTestId('surface')).toHaveClass('raised-surface', 'extra');
    expect(screen.getByTestId('surface')).toHaveAttribute('data-slot', 'raised-surface');
    expect(screen.getByTestId('surface')).toHaveAttribute('aria-label', 'Card');
  });

  it('keeps the attributes of a link given as render', () => {
    render(<RaisedSurface data-testid='surface' render={<a aria-label='Open' href='/x' />} />);
    expect(screen.getByTestId('surface').tagName).toBe('A');
    expect(screen.getByTestId('surface')).toHaveAttribute('href', '/x');
    expect(screen.getByTestId('surface')).toHaveClass('raised-surface');
  });

  it('replaces the children of the rendered element with its own children', () => {
    render(
      <RaisedSurface data-testid='surface' render={<section>original</section>}>
        replacement
      </RaisedSurface>,
    );
    expect(screen.getByTestId('surface')).toHaveTextContent('replacement');
    expect(screen.getByTestId('surface')).not.toHaveTextContent('original');
  });

  it('keeps the children of the rendered element when it is given none', () => {
    render(<RaisedSurface data-testid='surface' render={<section>original</section>} />);
    expect(screen.getByTestId('surface')).toHaveTextContent('original');
  });
});
