import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

import { markMenuItemPart, MenuItemPart } from './part-marker';

export type MenuItemTitleProps = ComponentProps<'span'>;

export const MenuItemTitle: FC<MenuItemTitleProps> = props => (
  <span {...props} className={cn('block min-w-0 truncate', props.className)} />
);

markMenuItemPart(MenuItemTitle, MenuItemPart.Title);
