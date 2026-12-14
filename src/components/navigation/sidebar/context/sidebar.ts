import { createContext } from 'react';

import type { FontSize } from '../../../../appearance/enums';
import type { SidebarItemForm, SidebarItemVariant, SidebarTooltipSide } from '../types';

/**
 * Defines the arrangement an item is rendered in, which is fixed for the life of a rail.
 */
export const SidebarArrangement = Object.freeze({
  Drawer: 'drawer',
  Rail: 'rail',
} as const);

export type SidebarArrangement = (typeof SidebarArrangement)[keyof typeof SidebarArrangement];

interface SidebarContextBase {
  /**
   * The value of the item that is active, or `null` when no item on the rail is.
   *
   * A composed rail that names no default starts on `null`, and stays on it until the reader picks:
   * it has no list of items to take a first value from.
   */
  readonly activeValue: null | string;
  /**
   * The form the rail renders its items in: which parts of each item's content appear, and the axis
   * they stack on when more than one does.
   *
   * The rail declares the form rather than each item deriving it, because it is a property of the
   * rail: one rail renders every item in one form.
   */
  readonly form: SidebarItemForm;
  /**
   * Whether the rail is site navigation rather than a set of controls over one view.
   *
   * A navigating rail renders as a `nav` landmark and its active item carries `aria-current`, which
   * is what assistive technology reads for which page the reader is on. A rail whose items are
   * buttons acting in place renders a plain container and no item claims a page.
   */
  readonly isNavigation: boolean;
  /**
   * The classes the rail merges onto every one of its items, ahead of the classes an item is given
   * directly.
   *
   * The classes are carried in context rather than threaded per item so both forms receive them:
   * the data form's items are rendered by the rail itself, and the composed form's items would
   * otherwise each repeat them. An item's own `className` merges after these and wins where they
   * conflict.
   */
  readonly itemClassName: string | undefined;
  readonly labelFontSize?: `${FontSize}`;
  /**
   * The function an item calls to report that the reader picked it.
   */
  readonly select: (value: string) => void;
}

/**
 * Defines what an item reads from the arrangement it sits in.
 *
 * The arrangement is discriminated rather than flagged, so a member that belongs to one of them is
 * reachable only after the arrangement has been established. Both arms are supplied by their own
 * component and neither is ever recomputed, because which one a reader sees is settled in CSS.
 */
export type SidebarContextValue =
  | (SidebarContextBase & {
      readonly itemVariant: `${SidebarItemVariant.Navigation}`;
      readonly type: typeof SidebarArrangement.Drawer;
    })
  | (SidebarContextBase & {
      readonly itemVariant: `${SidebarItemVariant}`;
      /**
       * The edge an item's tooltip opens from.
       *
       * The side is carried in context because where the tooltip opens follows from where the rail
       * is docked, which is the rail's fact rather than each item's, and only the rail is in a
       * position to know it.
       *
       * The side belongs to this arrangement alone, because a drawer renders its items expanded and
       * has no tooltip to place.
       */
      readonly tooltipSide: SidebarTooltipSide;
      readonly type: typeof SidebarArrangement.Rail;
    });

export const SidebarContext = createContext<null | SidebarContextValue>(null);
