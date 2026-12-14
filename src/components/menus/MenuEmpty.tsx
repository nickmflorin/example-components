import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export type MenuEmptyProps = ComponentProps<'p'>;

export const MenuEmpty: FC<MenuEmptyProps> = ({ className, ...props }) => (
  <p
    {...props}
    className={cn('px-2 py-3 text-center text-[13px] text-muted-foreground', className)}
    data-slot='menu-empty'
  />
);
