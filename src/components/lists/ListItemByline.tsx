import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';
import { Byline } from '../typography/Byline';

export interface ListItemBylineProps extends ComponentProps<typeof Byline> {}

/**
 * Renders a list row's line of secondary facts, joined by middle dots.
 *
 * The dots are visible by product decision, so the line reads as one byline. The byline has no slot
 * of its own, so a row may place it in a {@link ListItemFooter} or anywhere else.
 */
export const ListItemByline: FC<ListItemBylineProps> = ({ children, className, ...props }) => (
  <Byline data-slot='item-byline' {...props} className={cn('text-xs', className)}>
    {children}
  </Byline>
);
