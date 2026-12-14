import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib/class-names';

import { markMenuItemPart, MenuItemPart } from './part-marker';

export type MenuItemTrailingProps = ComponentProps<'span'>;

export const MenuItemTrailing: FC<MenuItemTrailingProps> = props => (
  <span
    {...props}
    className={cn('flex shrink-0 items-center text-xs text-muted-foreground', props.className)}
  />
);

markMenuItemPart(MenuItemTrailing, MenuItemPart.Trailing);
