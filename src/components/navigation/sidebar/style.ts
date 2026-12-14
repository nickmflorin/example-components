import type { SidebarItemForm } from './types';

/**
 * Returns the horizontal inset that holds a rail's items off its edges, for the form they are
 * rendered in.
 */
export const sidebarRailInsetClasses = (form: SidebarItemForm): string =>
  form.orientation === undefined
    ? 'px-2'
    : 'px-1 @min-sidebar/sidebar:px-1.5 @min-sidebar-wide/sidebar:px-2';
