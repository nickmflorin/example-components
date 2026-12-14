import { use } from 'react';

import type { SidebarContextValue } from '../context/sidebar';

import { SidebarContext } from '../context/sidebar';

export const useSidebar = (): SidebarContextValue => {
  const context = use(SidebarContext);
  if (context === null) {
    throw new Error('A <SidebarItem /> must be rendered inside a <Sidebar />.');
  }
  return context;
};
