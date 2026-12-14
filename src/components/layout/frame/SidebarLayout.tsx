import type { ComponentProps, FC, ReactNode } from 'react';

import { forceHiddenOverflow } from '../overflow';

import { Content } from './Content';
import { SidebarContainer } from './SidebarContainer';

export interface SidebarLayoutProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
  /**
   * A rail belonging to one page, sitting one layer down inside the content region.
   *
   * A sidebar layout creates no landmark of any kind, which is what lets it nest inside the frame's
   * `main` wherever a page splits its own navigation from its content.
   */
  readonly sidebar: ReactNode;
}

export const SidebarLayout: FC<SidebarLayoutProps> = ({
  children,
  className,
  sidebar,
  ...props
}) => (
  <div
    {...props}
    className={forceHiddenOverflow('flex w-full max-w-full min-w-full grow', 'min-h-0', className)}
  >
    <SidebarContainer data-testid='sidebar-layout-sidebar'>{sidebar}</SidebarContainer>
    <Content data-testid='sidebar-layout-content'>{children}</Content>
  </div>
);
