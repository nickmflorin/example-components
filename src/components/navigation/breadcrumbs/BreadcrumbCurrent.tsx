import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

import { BreadcrumbSegment } from './BreadcrumbSegment';

export type BreadcrumbCurrentProps = ComponentProps<'span'>;

/**
 * Renders the segment naming the page the reader is already on.
 *
 * The segment is never a link, and carries `aria-current` so the trail says which of its segments
 * is the current page rather than leaving that to the colour alone.
 */
export const BreadcrumbCurrent: FC<BreadcrumbCurrentProps> = ({
  children,
  className,
  ...props
}) => (
  <BreadcrumbSegment>
    <span {...props} aria-current='page' className={cn('text-primary font-bold', className)}>
      {children}
    </span>
  </BreadcrumbSegment>
);
