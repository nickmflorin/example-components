import type { ReactNode } from 'react';
import { Fragment } from 'react';

import { useMenu } from './hooks/use-menu';
import { MenuListItem } from './MenuListItem';

interface MenuItemsRenderForm<M> {
  readonly children: (item: M) => ReactNode;
  readonly getItemDescription?: never;
  readonly getItemIcon?: never;
  readonly getItemTitle?: never;
  readonly getItemTrailing?: never;
}

interface MenuItemsGetterForm<M> {
  readonly children?: never;
  readonly getItemDescription?: (item: M) => ReactNode;
  readonly getItemIcon?: (item: M) => ReactNode;
  readonly getItemTitle: (item: M) => ReactNode;
  readonly getItemTrailing?: (item: M) => ReactNode;
}

export type MenuItemsProps<M> = (MenuItemsGetterForm<M> | MenuItemsRenderForm<M>) & {
  readonly data: readonly M[];
  /**
   * The content rendered in place of the rows when the query matches nothing. Omitted, a menu that
   * matches nothing renders nothing.
   */
  readonly empty?: ReactNode;
  /**
   * A callback invoked to read the text a query is matched against. Omitted, the menu does not
   * filter, which is how a menu with no search control is written.
   */
  readonly getItemSearchText?: (item: M) => string;
  /**
   * Reads the value identifying an item, which is what keys its row.
   */
  readonly getItemValue: (item: M) => string;
};

export const MenuItems = <M,>(props: MenuItemsProps<M>): ReactNode => {
  const menu = useMenu();
  const { getItemSearchText } = props;

  const matches =
    getItemSearchText === undefined || menu.normalizedQuery === ''
      ? props.data
      : props.data.filter(item =>
          getItemSearchText(item).toLowerCase().includes(menu.normalizedQuery),
        );

  if (matches.length === 0) {
    return props.empty;
  }
  if (props.children === undefined) {
    return matches.map(item => (
      <MenuListItem
        description={props.getItemDescription?.(item)}
        icon={props.getItemIcon?.(item)}
        key={props.getItemValue(item)}
        title={props.getItemTitle(item)}
        trailing={props.getItemTrailing?.(item)}
        value={props.getItemValue(item)}
      />
    ));
  }
  return matches.map(item => (
    <Fragment key={props.getItemValue(item)}>{props.children(item)}</Fragment>
  ));
};
