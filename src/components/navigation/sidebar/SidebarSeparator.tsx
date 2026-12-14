import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

export type SidebarSeparatorProps = ComponentProps<'hr'>;

export const SidebarSeparator: FC<SidebarSeparatorProps> = ({ className, ...props }) => (
  <hr
    {...props}
    className={cn('my-1 w-full border-surface-raised-border', className)}
    data-slot='sidebar-separator'
  />
);
