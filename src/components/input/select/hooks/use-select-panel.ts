import { use } from 'react';

import type { SelectPanelContextValue } from '../context';

import { SelectPanelContext } from '../context';

/**
 * Reads the entries, loading flag and search state of the select root a panel part renders inside.
 *
 * @throws {Error} Where the part renders outside a {@link SelectRoot}.
 */
export const useSelectPanel = (): SelectPanelContextValue => {
  const panel = use(SelectPanelContext);
  if (panel === null) {
    throw new Error('A select part rendered outside a SelectRoot.');
  }
  return panel;
};
