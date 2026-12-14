import type { FC, JSXElementConstructor, ReactElement, ReactNode } from 'react';
import { isValidElement } from 'react';

import type { SlotProps } from '../../../lib/react/slot';

import { slotAnyNode } from '../../../lib/react/slot';

/**
 * Defines the parts of a menu item's content that a caller's own component can stand as.
 */
export enum MenuItemPart {
  Content = 'content',
  Description = 'description',
  Icon = 'icon',
  Title = 'title',
  Trailing = 'trailing',
}

const MenuItemPartMarker = Symbol.for('example-components/menu-item-part');

export const markMenuItemPart = (
  component: JSXElementConstructor<never>,
  part: MenuItemPart,
): void => {
  Object.defineProperty(component, MenuItemPartMarker, { value: part });
};

const isMenuItemPartComponent = (type: ReactElement['type'], part: MenuItemPart): boolean =>
  (typeof type === 'function' || typeof type === 'object') &&
  Reflect.get(type, MenuItemPartMarker) === part;

/**
 * Resolves a node into the slot of a menu item part: a node whose component is marked as that part
 * stands as given, and any other node is wrapped by the part's wrapper.
 */
export const slotMenuItemPart = (
  node: ReactNode,
  part: MenuItemPart,
  wrapper: FC<SlotProps>,
): ReactNode =>
  isValidElement(node) && isMenuItemPartComponent(node.type, part)
    ? node
    : slotAnyNode(node, part, wrapper);
