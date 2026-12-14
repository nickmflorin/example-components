import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface ListItemBodyProps extends ComponentProps<'div'> {}

export const ListItemBody: FC<ListItemBodyProps> = ({ className, ...props }) => (
  <div
    {...props}
    className={cn('flex flex-auto flex-col min-w-0 gap-2', className)}
    data-slot='item-body'
  />
);
