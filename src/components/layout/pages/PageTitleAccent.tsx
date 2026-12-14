import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

export interface PageTitleAccentProps extends ComponentProps<'span'> {
  readonly children: ReactNode;
}

export const PageTitleAccent: FC<PageTitleAccentProps> = ({ children, className, ...props }) => (
  <span {...props} className={cn('text-primary', className)}>
    {children}
  </span>
);
