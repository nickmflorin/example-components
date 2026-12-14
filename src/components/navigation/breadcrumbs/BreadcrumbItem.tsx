import type { FC } from 'react';

import type { BreadcrumbSegmentProps } from './BreadcrumbSegment';

import { cn } from '../../../lib';

import { BreadcrumbSegment } from './BreadcrumbSegment';

export type BreadcrumbItemProps = BreadcrumbSegmentProps;

/**
 * Renders a segment the reader can follow, which is every segment holding a link.
 *
 * The hover treatment is what separates this from {@link BreadcrumbStatic}: a segment that lifts on
 * hover promises somewhere to go, so only a segment that has somewhere carries it.
 */
export const BreadcrumbItem: FC<BreadcrumbItemProps> = ({ children, className, ...props }) => (
  <BreadcrumbSegment
    {...props}
    className={cn('text-muted-foreground transition-colors hover:text-foreground', className)}
  >
    {children}
  </BreadcrumbSegment>
);
