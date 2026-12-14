import type { ReactElement } from 'react';

import type { IconSource } from '../../../lib/icons';
import type { StripContent, StripFallback } from '../../strips/util/layout';

export type TabIconSource = IconSource;

export type TabSelectHandler<V extends string = string> = (value: V) => void;

/**
 * Defines whether a tab may move out of the row into the More menu.
 */
export enum TabOverflow {
  Always = 'always',
  Auto = 'auto',
  Never = 'never',
}

/**
 * Defines the order the More menu lists its tabs.
 */
export enum TabMenuOrder {
  Removal = 'removal',
  Source = 'source',
}

/**
 * Defines where a rail shows its tabs' icons.
 */
export enum TabIconPlacement {
  All = 'all',
  /**
   * The icons shown only in the collapsed dropdown.
   */
  CollapsedMenu = 'collapsed-menu',
}

/**
 * Defines whether each icon placement shows a tab's icon in the row.
 *
 * The type-aware lint refuses a comparison of a string-typed prop to an enum member, so consumers
 * branch on this record instead.
 */
export const TabIconPlacements = {
  [TabIconPlacement.All]: { isRowIconVisible: true },
  [TabIconPlacement.CollapsedMenu]: { isRowIconVisible: false },
} as const satisfies Record<TabIconPlacement, { readonly isRowIconVisible: boolean }>;

/**
 * Defines how a rail overflows into a trailing More menu instead of falling to a column.
 */
export interface TabsOverflow {
  /**
   * The behavior of the rail when no step fits: stack its tabs in a column, wrap the row, or
   * collapse the whole strip into one dropdown that shows the active tab.
   *
   * @default 'stack'
   */
  readonly fallback?: `${StripFallback}`;
  readonly iconPlacement?: `${TabIconPlacement}`;
  /**
   * The most tabs the row holds inline, however much space there is.
   */
  readonly maxVisible?: number;
  /**
   * The order the More menu lists its tabs in.
   *
   * @default 'source'
   */
  readonly menuOrder?: `${TabMenuOrder}`;
  /**
   * The fewest tabs that stay inline, below which the next step is tried.
   *
   * @default 1
   */
  readonly minVisible?: number;
  readonly moreLabel: string;
  /**
   * The contents to try in one row, in order, such as labels and then icons.
   */
  readonly steps?: readonly [StripContent, ...StripContent[]];
}

/**
 * Defines what a tab shows, independently of what activating it does.
 */
interface TabContent<V extends string> {
  /**
   * The number shown in a badge after the label, where a tab that declares none shows no badge.
   */
  readonly count?: number;
  /**
   * The icon rendered ahead of the label, which takes the accent color while the tab is active.
   */
  readonly icon?: TabIconSource;
  readonly label: string;
  /**
   * The position of the tab relative to the More menu.
   *
   * @default 'auto'
   */
  readonly overflow?: `${TabOverflow}`;
  /**
   * The rank at which an automatic tab leaves the row, where a higher one leaves first.
   */
  readonly overflowPriority?: number;
  /**
   * The identifier of the tab on its rail, which a selection reports back to the consumer.
   */
  readonly value: V;
}

/**
 * Defines the three ways a {@link Tab} is activated: a navigable link, a button that triggers a
 * callback, or a custom element that handles navigation for the consumer.
 *
 * A consumer whose routing library exposes a custom Link component supplies that component to the
 * {@link Tab} through the `render` prop.
 */
type TabTarget<V extends string> =
  | { readonly href: string; readonly onSelect?: TabSelectHandler<V>; readonly render?: never }
  | { readonly href?: never; readonly onSelect: TabSelectHandler<V>; readonly render?: never }
  | {
      readonly href?: never;
      readonly onSelect?: TabSelectHandler<V>;
      readonly render: ReactElement;
    };

/**
 * Defines one tab as data, for a rail that declares its tabs through its `tabs` prop rather than
 * through {@link Tab} children.
 */
export type TabDefinition<V extends string = string> = TabContent<V> & TabTarget<V>;

/**
 * Defines a tab whose selection callback is already bound to its value.
 */
export type TabMenuEntry = TabContent<string> &
  (
    | { readonly href: string; readonly render?: never }
    | { readonly href?: never; readonly render: ReactElement }
    | { readonly href?: never; readonly render?: never }
  ) & { readonly onSelect: () => void };

/**
 * Defines a rail's tabs, as a list that cannot be empty.
 *
 * The first tab is what a rail falls back to when the consumer names no default, so an empty list
 * would leave the rail with no answer to give.
 */
export type TabDefinitions<V extends string = string> = readonly [
  TabDefinition<V>,
  ...TabDefinition<V>[],
];
