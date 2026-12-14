import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

export interface PageActionsProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
}

export const PageActions: FC<PageActionsProps> = ({ children, className, ...props }) => (
  <div {...props} className={cn('flex items-center gap-3', className)}>
    {children}
  </div>
);
