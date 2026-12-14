import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

export interface PageDescriptionProps extends ComponentProps<'p'> {
  readonly children: ReactNode;
}

export const PageDescription: FC<PageDescriptionProps> = ({ children, className, ...props }) => (
  <p
    {...props}
    className={cn('max-w-[35rem] text-page-description', 'text-muted-foreground', className)}
  >
    {children}
  </p>
);
