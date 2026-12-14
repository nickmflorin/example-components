import type { ComponentProps, FC } from 'react';

import type { MenuItemComposedContent, MenuItemStructuredContent } from './types';

import { cn } from '../../../lib/class-names';

import { MenuItemDescription } from './MenuItemDescription';
import { MenuItemIcon } from './MenuItemIcon';
import { MenuItemTitle } from './MenuItemTitle';
import { MenuItemTrailing } from './MenuItemTrailing';
import { markMenuItemPart, MenuItemPart, slotMenuItemPart } from './part-marker';

export type MenuItemContentProps = (MenuItemComposedContent | MenuItemStructuredContent) &
  Omit<ComponentProps<'span'>, 'children' | 'title'>;

export const MenuItemContent: FC<MenuItemContentProps> = ({
  children,
  description,
  icon,
  title,
  trailing,
  ...props
}) => (
  <span
    {...props}
    className={cn('flex min-w-0 items-center gap-2', props.className)}
    data-slot='menu-item-content'
  >
    {children === undefined ? (
      <>
        {slotMenuItemPart(icon, MenuItemPart.Icon, MenuItemIcon)}
        <span className='flex min-w-0 flex-1 flex-col'>
          {slotMenuItemPart(title, MenuItemPart.Title, MenuItemTitle)}
          {slotMenuItemPart(description, MenuItemPart.Description, MenuItemDescription)}
        </span>
        {slotMenuItemPart(trailing, MenuItemPart.Trailing, MenuItemTrailing)}
      </>
    ) : (
      children
    )}
  </span>
);

markMenuItemPart(MenuItemContent, MenuItemPart.Content);
