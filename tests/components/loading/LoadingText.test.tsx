import type { ReactNode } from 'react';
import { createRef } from 'react';

import { isInaccessible, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LoadingText } from '../../../src/components/loading/LoadingText';

const DotsMarkup =
  '<span aria-hidden="true" class="loading-text-dots">' +
  '<span class="loading-text-dot">.</span>' +
  '<span class="loading-text-dot">.</span>' +
  '<span class="loading-text-dot">.</span>' +
  '</span>';

describe('LoadingText', () => {
  it('renders its string child followed by the dots', () => {
    render(<LoadingText data-testid='text'>Connecting</LoadingText>);
    expect(screen.getByTestId('text').tagName).toBe('SPAN');
    expect(screen.getByTestId('text')).toHaveTextContent(/^Connecting\.\.\.$/);
    expect(screen.getByText('Connecting')).toBe(screen.getByTestId('text'));
  });

  it('hides the dots from the accessibility tree and leaves the child readable', () => {
    render(<LoadingText data-testid='text'>Connecting</LoadingText>);
    expect(isInaccessible(screen.getByTestId('text'))).toBe(false);
    expect(screen.getAllByText('.')).toHaveLength(3);
    for (const dot of screen.getAllByText('.')) {
      expect(isInaccessible(dot)).toBe(true);
    }
  });

  it.each<[string, ReactNode]>([
    ['undefined', undefined],
    ['null', null],
    ['false', false],
    ['an empty string', ''],
  ])('renders nothing when the child is %s', (_label, child) => {
    render(<LoadingText data-testid='text'>{child}</LoadingText>);
    expect(screen.queryByTestId('text')).toBeNull();
    expect(screen.queryByText('.')).toBeNull();
  });

  it('renders nothing when it has no children at all', () => {
    render(<LoadingText data-testid='text' />);
    expect(screen.queryByTestId('text')).toBeNull();
  });

  it('forwards the className, data attributes and other span props to the root span', () => {
    render(
      <LoadingText className='extra' data-state='busy' data-testid='text' title='Status'>
        Connecting
      </LoadingText>,
    );
    expect(screen.getByTestId('text').tagName).toBe('SPAN');
    expect(screen.getByTestId('text')).toHaveClass('extra');
    expect(screen.getByTestId('text')).toHaveAttribute('data-state', 'busy');
    expect(screen.getByTestId('text')).toHaveAttribute('title', 'Status');
  });

  it('renders the child element under asChild with the merged className and its dots', () => {
    render(
      <LoadingText asChild className='extra' data-testid='text'>
        <p className='own'>Connecting</p>
      </LoadingText>,
    );
    expect(screen.getByTestId('text').tagName).toBe('P');
    expect(screen.getByTestId('text')).toHaveClass('own', 'extra');
    expect(screen.getByTestId('text')).toHaveTextContent(/^Connecting\.\.\.$/);
    expect(screen.getByTestId('text')).toContainHTML(DotsMarkup);
    expect(within(screen.getByTestId('text')).getAllByText('.')).toHaveLength(3);
  });

  it('renders three dots in an element carrying the classes the stylesheet animates', () => {
    render(<LoadingText data-testid='text'>Connecting</LoadingText>);
    expect(screen.getByTestId('text')).toContainHTML(DotsMarkup);
    expect(within(screen.getByTestId('text')).getAllByText('.')).toHaveLength(3);
  });

  it('puts a ref on the root span', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <LoadingText data-testid='text' ref={ref}>
        Connecting
      </LoadingText>,
    );
    expect(ref.current).toBe(screen.getByTestId('text'));
  });
});
