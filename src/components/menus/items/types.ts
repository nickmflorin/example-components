import type { ComponentProps, ReactElement, ReactNode } from 'react';

/**
 * Defines the glyph that marks a selected row.
 */
export enum SelectionMark {
  Check = 'check',
  Checkbox = 'checkbox',
}

/**
 * Defines the end of a row its selection mark sits at.
 */
export enum SelectionMarkSide {
  End = 'end',
  Start = 'start',
}

/**
 * Defines the heights a list row can take other than a fixed number of pixels.
 */
export enum ItemHeight {
  /**
   * A height that follows the row's content.
   */
  Auto = 'auto',
}

/**
 * Defines the sizing a settings layer gives every list row beneath it.
 */
export interface MenuItemSizing {
  /**
   * The classes every row takes, ahead of a row's own.
   */
  readonly itemClassName?: string;
  /**
   * The height of every row in pixels, or {@link ItemHeight.Auto} for a row that follows its
   * content.
   */
  readonly itemHeight?: `${ItemHeight}` | number;
  /**
   * The least height of every row, in pixels.
   */
  readonly minItemHeight?: number;
}

/**
 * Defines the form of a menu item's content built from its parts, in contrast to
 * {@link MenuItemReplacedContent}, which replaces the content region whole.
 */
export interface MenuItemStructuredContent {
  readonly children?: never;
  readonly description?: ReactNode;
  readonly icon?: ReactNode;
  readonly title: ReactNode;
  readonly trailing?: ReactNode;
}

/**
 * Defines the form of a content region that holds arbitrary children in place of the structured
 * parts.
 */
export interface MenuItemComposedContent {
  readonly children: ReactNode;
  readonly description?: never;
  readonly icon?: never;
  readonly title?: never;
  readonly trailing?: never;
}

/**
 * Defines the form of a menu item's content in which one element replaces the content region, with
 * none of the structured parts.
 */
export interface MenuItemReplacedContent {
  readonly children: ReactElement;
  readonly description?: never;
  readonly icon?: never;
  readonly title?: never;
  readonly trailing?: never;
}

/**
 * Defines the two forms a menu item's content takes, {@link MenuItemStructuredContent} or
 * {@link MenuItemReplacedContent}.
 */
export type MenuItemContentForm = MenuItemReplacedContent | MenuItemStructuredContent;

export interface MenuItemMarkGlyphProps extends Omit<ComponentProps<'span'>, 'children'> {
  readonly isSelected: boolean;
}

/**
 * Defines how a menu item shows that it is selected.
 */
export interface MenuItemSelection {
  readonly isSelectedTinted: boolean;
  readonly selectionMark: SelectionMark;
  readonly selectionMarkSide: SelectionMarkSide;
}

/**
 * Defines the settings a list row reads from the nearest settings layer above it: its sizing, and
 * how it shows that its item is selected.
 */
export interface MenuItemSettings extends MenuItemSizing {
  /**
   * How the row shows that its item is selected, or null for a row that shows no selection.
   */
  readonly selection: MenuItemSelection | null;
}
