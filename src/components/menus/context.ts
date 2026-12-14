import { createContext } from 'react';

export interface MenuState {
  /**
   * The query trimmed and lowercased, which is the form a filter compares against.
   */
  readonly normalizedQuery: string;
  /**
   * The query as typed, which is what a search control renders.
   */
  readonly query: string;
  readonly select: (value: null | string) => void;
  readonly setQuery: (query: string) => void;
  /**
   * The value in effect, which is the caller's when controlled, the menu's own when not, and the
   * optimistic one while a controlled caller has yet to catch up.
   */
  readonly value: null | string;
}

export const MenuContext = createContext<MenuState | null>(null);
