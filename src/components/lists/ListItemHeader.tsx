import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface ListItemHeaderProps extends ComponentProps<'div'> {}

export const ListItemHeader: FC<ListItemHeaderProps> = ({ className, ...props }) => (
  <div
    data-slot='item-header'
    {...props}
    className={cn('flex items-center gap-4 min-w-0', className)}
  />
);
