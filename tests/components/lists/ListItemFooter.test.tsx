import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListItemByline, ListItemFooter } from '../../../src/components/lists';

describe('ListItemFooter', () => {
  it('carries the item-footer slot', () => {
    render(<ListItemFooter data-testid='footer'>Body</ListItemFooter>);
    expect(screen.getByTestId('footer')).toHaveAttribute('data-slot', 'item-footer');
  });

  it('renders children that are not a byline', () => {
    render(
      <ListItemFooter data-testid='footer'>
        <button type='button'>Open</button>
        <span>Chip</span>
      </ListItemFooter>,
    );
    expect(screen.getByTestId('footer')).toContainElement(
      screen.getByRole('button', { name: 'Open' }),
    );
    expect(screen.getByTestId('footer')).toContainElement(screen.getByText('Chip'));
  });

  it('renders a byline beside other content', () => {
    render(
      <ListItemFooter data-testid='footer'>
        <ListItemByline data-testid='byline'>
          <span>Ana</span>
          <span>Jun 3</span>
        </ListItemByline>
        <button type='button'>Open</button>
      </ListItemFooter>,
    );
    expect(screen.getByTestId('footer')).toContainElement(screen.getByTestId('byline'));
    expect(screen.getByTestId('byline').textContent).toBe('Ana·Jun 3');
    expect(screen.getByTestId('footer')).toContainElement(
      screen.getByRole('button', { name: 'Open' }),
    );
  });

  it("merges a caller's className with its own", () => {
    render(
      <ListItemFooter className='extra' data-testid='footer'>
        Body
      </ListItemFooter>,
    );
    expect(screen.getByTestId('footer')).toHaveClass('extra', 'flex', 'flex-wrap', 'items-center');
  });

  it('spreads other props onto the element', () => {
    render(
      <ListItemFooter aria-label='Row footer' data-testid='footer' id='row-footer'>
        Body
      </ListItemFooter>,
    );
    expect(screen.getByTestId('footer')).toHaveAttribute('aria-label', 'Row footer');
    expect(screen.getByTestId('footer')).toHaveAttribute('id', 'row-footer');
  });
});
