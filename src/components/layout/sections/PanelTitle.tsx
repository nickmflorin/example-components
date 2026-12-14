import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

export interface PanelTitleProps extends ComponentProps<'h2'> {
  readonly children: ReactNode;
}

export const PanelTitle: FC<PanelTitleProps> = ({ children, className, ...props }) => (
  <h2
    {...props}
    className={cn('text-xl', 'leading-tight font-semibold tracking-[-0.01em]', className)}
  >
    {children}
  </h2>
);
