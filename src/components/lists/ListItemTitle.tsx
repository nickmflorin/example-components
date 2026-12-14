import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface ListItemTitleProps extends ComponentProps<'div'> {}

export const ListItemTitle: FC<ListItemTitleProps> = ({ className, ...props }) => (
  <div
    data-slot='item-title'
    {...props}
    className={cn('flex min-w-0 grow items-center gap-2', 'text-sm font-medium', className)}
  />
);
