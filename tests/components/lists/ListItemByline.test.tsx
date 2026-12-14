import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemByline } from '../../../src/components/lists';

describe('ListItemByline', () => {
  it('places one aria-hidden separator between each pair of children and none first', () => {
    render(
      <ListItemByline data-testid='byline'>
        <span>Ana</span>
        <span>Jun 3</span>
        <span>12 turns</span>
      </ListItemByline>,
    );
    const separators = screen.getAllByText('·');
    expect(separators).toHaveLength(2);
    separators.forEach(separator => expect(separator).toHaveAttribute('aria-hidden', 'true'));
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3·12 turns');
  });

  it('drops null, undefined and false children so no separator is left dangling', () => {
    render(
      <ListItemByline data-testid='byline'>
        <span>Ana</span>
        {null}
        {undefined}
        {false}
        <span>Jun 3</span>
      </ListItemByline>,
    );
    expect(screen.getAllByText('·')).toHaveLength(1);
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3');
  });

  it('renders no separator for a single child', () => {
    render(
      <ListItemByline data-testid='byline'>
        <span>Ana</span>
      </ListItemByline>,
    );
    expect(screen.queryByText('·')).not.toBeInTheDocument();
    expect(screen.getByTestId('byline').textContent).toBe('Ana');
  });

  it('renders no separator when every child is dropped but one', () => {
    render(
      <ListItemByline data-testid='byline'>
        {null}
        <span>Ana</span>
        {false}
      </ListItemByline>,
    );
    expect(screen.queryByText('·')).not.toBeInTheDocument();
  });

  it("merges a caller's className", () => {
    render(
      <ListItemByline className='extra' data-testid='byline'>
        <span>Ana</span>
      </ListItemByline>,
    );
    expect(screen.getByTestId('byline')).toHaveClass('extra');
  });

  it('carries the byline slot and not the footer slot', () => {
    render(
      <ListItemByline data-testid='byline'>
        <span>Ana</span>
        <span>Jun 3</span>
      </ListItemByline>,
    );
    expect(screen.getByTestId('byline')).toHaveAttribute('data-slot', 'item-byline');
    expect(screen.getByTestId('byline')).not.toHaveAttribute('data-slot', 'item-footer');
  });
});
