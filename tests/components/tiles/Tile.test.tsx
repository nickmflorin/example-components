import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RaisedSurface } from '../../../src/components/structural/RaisedSurface';
import { Tile } from '../../../src/components/tiles/Tile';

describe('Tile', () => {
  it('renders a div carrying the tile class and slot', () => {
    render(<Tile data-testid='tile'>content</Tile>);
    expect(screen.getByTestId('tile').tagName).toBe('DIV');
    expect(screen.getByTestId('tile')).toHaveClass('tile');
    expect(screen.getByTestId('tile')).toHaveAttribute('data-slot', 'tile');
    expect(screen.getByTestId('tile')).toHaveTextContent('content');
  });

  it('merges the caller className beside tile', () => {
    render(<Tile className='min-h-16 extra' data-testid='tile' />);
    expect(screen.getByTestId('tile')).toHaveClass('tile', 'min-h-16', 'extra');
  });

  it('leaves out the selected and interactive attributes by default', () => {
    render(<Tile data-testid='tile' />);
    expect(screen.getByTestId('tile')).not.toHaveAttribute('data-selected');
    expect(screen.getByTestId('tile')).not.toHaveAttribute('data-interactive');
  });

  it.each<[string, { readonly isInteractive?: boolean; readonly isSelected?: boolean }, string]>([
    ['writes data-selected on a selected tile', { isSelected: true }, 'data-selected'],
    ['writes data-interactive on an interactive tile', { isInteractive: true }, 'data-interactive'],
  ])('%s', (_label, state, attribute) => {
    render(<Tile data-testid='tile' {...state} />);
    expect(screen.getByTestId('tile')).toHaveAttribute(attribute, '');
  });

  it('carries its attributes and class onto the surface given as render', () => {
    render(
      <Tile
        className='extra'
        data-testid='tile'
        isInteractive
        isSelected
        render={<RaisedSurface />}
      >
        content
      </Tile>,
    );
    expect(screen.getByTestId('tile')).toHaveClass('raised-surface', 'tile', 'extra');
    expect(screen.getByTestId('tile')).toHaveAttribute('data-selected', '');
    expect(screen.getByTestId('tile')).toHaveAttribute('data-interactive', '');
    expect(screen.getByTestId('tile')).toHaveTextContent('content');
  });

  it('renders the element given as render', () => {
    render(<Tile data-testid='tile' render={<section />} />);
    expect(screen.getByTestId('tile').tagName).toBe('SECTION');
    expect(screen.getByTestId('tile')).toHaveAttribute('data-slot', 'tile');
  });

  it('replaces the children of the rendered element with its own children', () => {
    render(
      <Tile data-testid='tile' render={<section>original</section>}>
        replacement
      </Tile>,
    );
    expect(screen.getByTestId('tile')).toHaveTextContent('replacement');
    expect(screen.getByTestId('tile')).not.toHaveTextContent('original');
  });
});
