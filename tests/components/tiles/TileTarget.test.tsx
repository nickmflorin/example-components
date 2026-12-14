import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Tile } from '../../../src/components/tiles/Tile';
import { TileTarget } from '../../../src/components/tiles/TileTarget';

describe('TileTarget', () => {
  it('marks itself as the press target and outlines focus in an interactive tile', () => {
    render(
      <Tile isInteractive>
        <TileTarget data-testid='target'>content</TileTarget>
      </Tile>,
    );
    expect(screen.getByTestId('target')).toHaveAttribute('data-press-target', '');
    expect(screen.getByTestId('target')).toHaveAttribute('data-slot', 'tile-target');
    expect(screen.getByTestId('target')).toHaveClass(
      'cursor-pointer',
      'rounded-(--radius-card)',
      'focused-within:outline-focus',
      '*:outline-none',
      '*:focus-visible:border-transparent',
      '*:focus-visible:ring-0',
    );
    expect(screen.getByTestId('target')).toHaveTextContent('content');
  });

  it('carries no press target and no interaction classes in a tile that is not interactive', () => {
    render(
      <Tile>
        <TileTarget data-testid='target' />
      </Tile>,
    );
    expect(screen.getByTestId('target')).not.toHaveAttribute('data-press-target');
    expect(screen.getByTestId('target')).not.toHaveClass(
      'cursor-pointer',
      'focused-within:outline-focus',
      '*:outline-none',
    );
  });

  it('merges the caller className and lets the caller replace its slot', () => {
    render(
      <Tile isInteractive>
        <TileTarget className='flex-1' data-slot='item-row-link' data-testid='target' />
      </Tile>,
    );
    expect(screen.getByTestId('target')).toHaveClass('flex-1', 'cursor-pointer');
    expect(screen.getByTestId('target')).toHaveAttribute('data-slot', 'item-row-link');
  });

  it('throws when it is rendered outside a tile', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<TileTarget />)).toThrow(/outside a Tile/u);
    vi.restoreAllMocks();
  });
});
