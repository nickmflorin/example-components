import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

import { SidebarLabel } from './SidebarLabel';

export interface SidebarGroupProps extends ComponentProps<'div'> {
  readonly label?: ReactNode;
}

export const SidebarGroup: FC<SidebarGroupProps> = ({ children, className, label, ...props }) => (
  <div {...props} className={cn('flex w-full flex-col gap-1', className)} data-slot='sidebar-group'>
    {label === undefined ? null : <SidebarLabel className='mb-1'>{label}</SidebarLabel>}
    {children}
  </div>
);
