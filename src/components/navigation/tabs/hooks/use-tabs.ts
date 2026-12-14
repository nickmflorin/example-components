import { use } from 'react';

import type { TabsContextValue } from '../context';

import { TabsContext } from '../context';

/**
 * Reads the rail a tab belongs to, from anywhere inside it.
 *
 * The hook throws outside a rail rather than returning `null`, because a tab rendered outside one
 * is a wiring mistake, and reporting it where it is made spares every consumer a branch nobody can
 * reach.
 */
export const useTabs = (): TabsContextValue => {
  const context = use(TabsContext);
  if (context === null) {
    throw new Error('A <Tab /> must be rendered inside a <Tabs />.');
  }
  return context;
};
