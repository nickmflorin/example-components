import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

import { markMenuItemPart, MenuItemPart } from './part-marker';

export type MenuItemDescriptionProps = ComponentProps<'span'>;

export const MenuItemDescription: FC<MenuItemDescriptionProps> = props => (
  <span
    {...props}
    className={cn(
      'block min-w-0 truncate text-xs font-medium text-muted-foreground',
      props.className,
    )}
  />
);

markMenuItemPart(MenuItemDescription, MenuItemPart.Description);
