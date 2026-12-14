import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface ListItemFooterProps extends ComponentProps<'div'> {}

/**
 * Renders the footer slot of a list row, which may hold any content.
 *
 * The slot is its own part, apart from {@link ListItemByline}, so that a footer can hold content
 * that is not a byline, or a byline beside a chip or an action, and a byline is never forced into a
 * footer.
 */
export const ListItemFooter: FC<ListItemFooterProps> = ({ children, className, ...props }) => (
  <div
    data-slot='item-footer'
    {...props}
    className={cn('flex flex-wrap items-center gap-x-2 gap-y-1', className)}
  >
    {children}
  </div>
);
