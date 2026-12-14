import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export type MenuListProps = ComponentProps<'div'>;

export const MenuList: FC<MenuListProps> = ({ className, ...props }) => (
  <div
    {...props}
    className={cn('max-h-72 overflow-y-auto', className)}
    data-slot='menu-list'
    role='listbox'
  />
);
