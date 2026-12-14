import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

export interface PageTitleProps extends ComponentProps<'h1'> {
  readonly children: ReactNode;
}

export const PageTitle: FC<PageTitleProps> = ({ children, className, ...props }) => (
  <h1
    {...props}
    className={cn('text-page-title', 'leading-tight font-bold tracking-[-0.01em]', className)}
  >
    {children}
  </h1>
);
