import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

import { markMenuItemPart, MenuItemPart } from './part-marker';

export type MenuItemIconProps = ComponentProps<'span'>;

export const MenuItemIcon: FC<MenuItemIconProps> = props => (
  <span
    {...props}
    aria-hidden
    className={cn('flex shrink-0 items-center justify-center', props.className)}
  />
);

markMenuItemPart(MenuItemIcon, MenuItemPart.Icon);
