import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface ListItemActionsProps extends ComponentProps<'div'> {}

export const ListItemActions: FC<ListItemActionsProps> = ({ className, ...props }) => (
  <div
    data-slot='item-actions'
    {...props}
    className={cn('flex shrink-0 items-center gap-1', className)}
  />
);
