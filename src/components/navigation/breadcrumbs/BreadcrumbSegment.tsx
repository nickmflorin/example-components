import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

/**
 * Renders the separator between breadcrumb items.
 *
 * The separator sits inside the breadcrumb item rather than between two items, so that a screen
 * reader counts one item per breadcrumb segment rather than one per segment and one per slash.
 */
const BreadcrumbSeparator: FC<ComponentProps<'span'>> = ({ className, ...props }) => (
  <span
    aria-hidden
    className={cn('text-muted-foreground/60 group-first/breadcrumb:hidden', className)}
    {...props}
  >
    /
  </span>
);

export type BreadcrumbSegmentProps = ComponentProps<'li'>;

/**
 * Renders one segment of a {@link Breadcrumbs} trail, along with the separator preceding it.
 *
 * The segment carries the colour rather than whatever it holds, which is what lets a consumer
 * supply its own link component without this package knowing what that component is: Tailwind's
 * preflight sets `color: inherit` on an anchor, so the segment's treatment reaches it.
 */
export const BreadcrumbSegment: FC<BreadcrumbSegmentProps> = ({
  children,
  className,
  ...props
}) => (
  <li
    {...props}
    className={cn('group/breadcrumb flex min-w-0 items-center gap-1.5 font-semibold', className)}
  >
    <BreadcrumbSeparator />
    <span className='min-w-0 truncate'>{children}</span>
  </li>
);
