import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';
import { Separator } from '../../shadcn/separator';

export type MenuSeparatorProps = ComponentProps<typeof Separator>;

export const MenuSeparator: FC<MenuSeparatorProps> = ({ className, ...props }) => (
  <Separator {...props} className={cn('my-1', className)} data-slot='menu-separator' />
);
