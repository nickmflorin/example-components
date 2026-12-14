import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../../lib';

export interface BreadcrumbsProps extends Omit<ComponentProps<'nav'>, 'aria-label'> {
  /**
   * The name the trail's navigation landmark is announced under, which the consuming application
   * supplies in the reader's own locale.
   */
  readonly 'aria-label': string;
  /**
   * The quick back action drawn before the first segment, such as a {@link BackIconButton}, or
   * absent when the trail has none.
   */
  readonly back?: ReactNode;
}
export const Breadcrumbs: FC<BreadcrumbsProps> = ({ back, children, className, ...props }) => (
  <nav {...props} className={cn('flex items-center gap-1.5', className)}>
    {back}
    <ol className='flex flex-wrap items-center gap-1.5'>{children}</ol>
  </nav>
);
