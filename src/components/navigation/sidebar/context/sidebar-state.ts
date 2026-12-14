import { createContext } from 'react';

/**
 * Defines what closed a drawer, which decides whether it is worth animating out.
 *
 * A dismissal ends with the reader where they were, so the sheet leaving is the only thing
 * happening and it plays. A pick starts a navigation, so the sheet leaving is competing with the
 * surface beneath it changing, and the surface wins, because that is what the reader asked for.
 */
export enum SidebarCloseReason {
  /**
   * The reader sent the drawer away without going anywhere: Escape, the close control, a press
   * outside it.
   */
  Dismissed = 'dismissed',
  /**
   * The reader picked a destination, so a navigation is already under way.
   */
  Navigated = 'navigated',
}

export interface SidebarStateContextValue {
  /**
   * Closes the drawer where the reader is staying put, animating it out.
   */
  readonly close: () => void;
  /**
   * Closes the drawer because the reader picked a destination and a navigation has begun.
   */
  readonly closeForNavigation: () => void;
  /**
   * The reason the drawer last closed, or null while it is open.
   */
  readonly closeReason: null | SidebarCloseReason;
  /**
   * Whether the drawer arrangement is open.
   */
  readonly isOpen: boolean;
  /**
   * Opens the drawer.
   */
  readonly open: () => void;
  /**
   * Toggles the drawer, which is what a trigger button reports to.
   */
  readonly toggle: () => void;
}

/**
 * Defines the context carrying whether a rail's drawer arrangement is open, separately from what
 * its items read.
 *
 * The two are separate because the control that opens a drawer is not inside it: a trigger in the
 * application header and the drawer in the frame's sidebar region are siblings, so the state has to
 * sit above both. Keeping it out of the item context also means a surface that only opens or closes
 * a drawer states nothing about how items render.
 */
export const SidebarStateContext = createContext<null | SidebarStateContextValue>(null);
