import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface ListItemContentProps extends ComponentProps<'div'> {}

export const ListItemContent: FC<ListItemContentProps> = ({ className, ...props }) => (
  <div
    data-slot='item-content'
    {...props}
    className={cn('flex flex-initial flex-col min-w-0 gap-1', className)}
  />
);
