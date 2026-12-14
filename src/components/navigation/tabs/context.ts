import { createContext } from 'react';

import type { TabIconPlacement } from './types';

export interface TabsContextValue {
  /**
   * The value of the tab that is active, or null when no tab on the rail is, as on a composed rail
   * that names no default before the reader picks a tab.
   */
  readonly activeValue: null | string;
  /**
   * Whether the rail is rendering its shared indicator.
   *
   * The indicator is one element shared by the whole rail, and it exists only once the rail has
   * measured its tabs in the browser. On a rail that has turned it off, and on every render before
   * that first measurement, each tab carries the active surface for itself, which keeps the active
   * tab surfaced on the first paint of a server-rendered page, before any script has run.
   */
  readonly hasIndicator: boolean;
  readonly iconPlacement: `${TabIconPlacement}`;
  readonly isActiveOutlined: boolean;
  /**
   * Whether the rail renders at its tighter size.
   */
  readonly isCompact: boolean;
  readonly isEqual: boolean;
  /**
   * Whether the rail shows its tabs as icons alone.
   */
  readonly isIconOnly: boolean;
  /**
   * Whether the rail is site navigation rather than a set of tabs over one view.
   *
   * A tab selects a panel inside the document, which is what `role="tab"` and `aria-selected`
   * describe; a navigation rail replaces the document, which is what `aria-current` describes and
   * which leaves every item in the tab order because that is what a reader expects of links. The
   * roving tabindex would take the inactive items out of reach of the Tab key on a surface where
   * nobody thinks to press an arrow.
   */
  readonly isNavigation: boolean;
  /**
   * Each tab's string label by value, since a composed tab's own label can be an element.
   */
  readonly labelsByValue: ReadonlyMap<string, string>;
  readonly longestLabelLength: number | undefined;
  /**
   * The function a tab calls to report that the reader picked it.
   */
  readonly select: (value: string) => void;
}

export const TabsContext = createContext<null | TabsContextValue>(null);
