import { use } from 'react';

import type { SidebarStateContextValue } from '../context/sidebar-state';

import { SidebarStateContext } from '../context/sidebar-state';

export const useSidebarState = (): SidebarStateContextValue => {
  const context = use(SidebarStateContext);
  if (context === null) {
    throw new Error(
      'A sidebar drawer and its trigger must be rendered inside a sidebar state provider.',
    );
  }
  return context;
};
