import type { ReactNode } from 'react';
import { createElement, Fragment } from 'react';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Byline } from '../../../src/components/typography';

describe('Byline', () => {
  it('renders a paragraph holding its children', () => {
    render(
      <Byline data-testid='byline'>
        <span>Ana</span>
      </Byline>,
    );
    expect(screen.getByTestId('byline').tagName).toBe('P');
    expect(screen.getByTestId('byline')).toHaveTextContent('Ana');
  });

  it('places one aria-hidden middle dot between each pair of children and none first', () => {
    render(
      <Byline data-testid='byline'>
        <span>Ana</span>
        <span>Jun 3</span>
        <span>12 turns</span>
      </Byline>,
    );
    const separators = screen.getAllByText('·');
    expect(separators).toHaveLength(2);
    separators.forEach(separator => expect(separator).toHaveAttribute('aria-hidden', 'true'));
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3·12 turns');
  });

  it('drops null, undefined and false children so no separator is left behind', () => {
    render(
      <Byline data-testid='byline'>
        {null}
        <span>Ana</span>
        {undefined}
        {false}
        <span>Jun 3</span>
        {null}
      </Byline>,
    );
    expect(screen.getAllByText('·')).toHaveLength(1);
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3');
  });

  it('renders no separator for a single child', () => {
    render(
      <Byline data-testid='byline'>
        {null}
        <span>Ana</span>
        {false}
      </Byline>,
    );
    expect(screen.queryByText('·')).not.toBeInTheDocument();
    expect(screen.getByTestId('byline').textContent).toBe('Ana');
  });

  it('places one separator between the two items of a fragment and none dangling', () => {
    render(
      <Byline data-testid='byline'>
        <>
          <span>Ana</span>
          <span>Jun 3</span>
        </>
      </Byline>,
    );
    expect(screen.getAllByText('·')).toHaveLength(1);
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3');
  });

  it('places a separator between a fragment item and a sibling outside the fragment', () => {
    render(
      <Byline data-testid='byline'>
        <span>Ana</span>
        <>
          <span>Jun 3</span>
          <span>12 turns</span>
        </>
      </Byline>,
    );
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3·12 turns');
  });

  it.each<[string, ReactNode]>([
    ['an empty fragment', createElement(Fragment)],
    ['a fragment of only null', <>{null}</>],
    ['a blank string', '  '],
  ])('leaves no separator beside %s', (_label, blank) => {
    render(
      <Byline data-testid='byline'>
        <span>Ana</span>
        {blank}
        <span>Jun 3</span>
      </Byline>,
    );
    expect(screen.getAllByText('·')).toHaveLength(1);
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3');
  });

  it('keeps 0 as a child and separates it from its sibling', () => {
    render(
      <Byline data-testid='byline'>
        <span>Ana</span>
        {0}
      </Byline>,
    );
    expect(screen.getAllByText('·')).toHaveLength(1);
    expect(screen.getByTestId('byline').textContent).toBe('Ana·0');
  });

  it("merges a caller's className over its own layout classes", () => {
    render(
      <Byline className='contents' data-testid='byline'>
        <span>Ana</span>
      </Byline>,
    );
    expect(screen.getByTestId('byline')).toHaveClass('contents', 'flex-wrap');
    expect(screen.getByTestId('byline')).not.toHaveClass('flex');
  });
});
