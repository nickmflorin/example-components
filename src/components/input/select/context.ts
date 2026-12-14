import type { ReactNode } from 'react';
import { createContext, use } from 'react';

import type { SelectErasedState, SelectSearchState } from './types';
import type { MenuItemContentForm } from '../../menus/items/types';

/**
 * Defines an item of a select as its list renders it, with the {@link MenuItemContentForm} its row
 * shows.
 */
export interface SelectEntry {
  readonly content: MenuItemContentForm;
  readonly id: string;
  readonly isDisabled: boolean;
  readonly label: string;
}

/**
 * Defines the state a select root shares with its triggers and value parts, which excludes the
 * list's entries and search, carried by {@link SelectPanelContextValue}.
 */
export interface SelectRootContextValue {
  readonly isOpen: boolean;
  readonly isSearchable: boolean;
  readonly placeholder: ReactNode;
  readonly selectedEntries: readonly SelectEntry[];
  /**
   * The root's state in the erased form {@link SelectErasedState} describes.
   */
  readonly state: SelectErasedState;
  /**
   * The content that stands for the selected items in a trigger.
   */
  readonly valueContent: ReactNode;
}

/**
 * Defines the context through which a select root shares its state with its parts, `null` outside
 * a root.
 */
export const SelectRootContext = createContext<null | SelectRootContextValue>(null);

/**
 * Reads what the select root shares with the trigger or value part rendered inside it.
 *
 * @throws {Error} Where the part renders outside a {@link SelectRoot}.
 */
export const useSelectRoot = (): SelectRootContextValue => {
  const root = use(SelectRootContext);
  if (root === null) {
    throw new Error('A select part rendered outside a SelectRoot.');
  }
  return root;
};

/**
 * Defines the entries, loading flag and search state a select root shares with the panel rendered
 * inside it.
 */
export interface SelectPanelContextValue {
  readonly entries: readonly SelectEntry[];
  readonly isLoading: boolean;
  readonly search: SelectSearchState;
}

/**
 * Defines the context through which a select root shares its list with its panel, `null` outside a
 * root.
 */
export const SelectPanelContext = createContext<null | SelectPanelContextValue>(null);
