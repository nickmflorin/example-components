import type { ComponentProps, FC } from 'react';

import type { MenuItemContentForm } from './items/types';

import { DropdownMenuItem as GeneratedDropdownMenuItem } from '../../shadcn/dropdown-menu';

import { MenuItemContent } from './items/MenuItemContent';

export type DropdownMenuItemProps = MenuItemContentForm &
  Omit<ComponentProps<typeof GeneratedDropdownMenuItem>, 'children' | 'title'>;

export const DropdownMenuItem: FC<DropdownMenuItemProps> = ({
  children,
  description,
  icon,
  title,
  trailing,
  ...props
}) => (
  <GeneratedDropdownMenuItem {...props}>
    {children ?? (
      <MenuItemContent description={description} icon={icon} title={title} trailing={trailing} />
    )}
  </GeneratedDropdownMenuItem>
);
