import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

import { PageKickerClassNames } from './style';

export interface PageEyebrowProps extends ComponentProps<'p'> {
  readonly children: ReactNode;
}

export const PageEyebrow: FC<PageEyebrowProps> = ({ children, ...props }) => (
  <p {...props} className={cn(PageKickerClassNames, props.className)}>
    {children}
  </p>
);
