import type { ComponentProps, FC, ReactNode } from 'react';

import { forceHiddenOverflow } from '../overflow';

export interface SidebarContainerProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
}

/**
 * Renders the wrapper the frame draws around a sidebar rail.
 *
 * The wrapper clips rather than scrolls. It is a definite-height box and never the rail's own
 * scroll container: a sidebar that scrolls does so inside the node the consumer passes, and one
 * partitioning its own scroll, such as an eyebrow pinned above a scrolling list, keeps that
 * freedom. An `overflow-y-auto` on the wrapper would force one scroll model on every sidebar, and
 * would nest a second scroll container the moment a consumer supplied its own.
 */
export const SidebarContainer: FC<SidebarContainerProps> = ({ children, className, ...props }) => (
  <div
    {...props}
    className={forceHiddenOverflow('flex h-full max-h-full min-h-full shrink-0', className)}
  >
    {children}
  </div>
);
