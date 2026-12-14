import { createContext, use } from 'react';

/**
 * Defines whether the enclosing {@link Tile} is interactive, holding `null` outside any tile.
 */
export const TileInteractivityContext = createContext<boolean | null>(null);

/**
 * Reads whether the enclosing {@link Tile} is interactive.
 *
 * @throws {Error} When it is called outside a {@link Tile}.
 */
export const useIsTileInteractive = (): boolean => {
  const isInteractive = use(TileInteractivityContext);
  if (isInteractive === null) {
    throw new Error(
      'useIsTileInteractive was called outside a Tile: render the part inside a Tile.',
    );
  }
  return isInteractive;
};
