import type { ComponentProps, FC, ReactNode } from 'react';

import { nodeHasRenderableContent } from '../../../lib';
import { forceHiddenOverflow } from '../overflow';

import { Content } from './Content';
import { SidebarContainer } from './SidebarContainer';

export interface MainProps extends ComponentProps<'div'> {
  readonly children: ReactNode;
  /**
   * The application's rail, which sits in the row beside the `main` landmark rather than inside it,
   * because site navigation is not the dominant content of the document.
   */
  readonly sidebar?: ReactNode;
}

export const Main: FC<MainProps> = ({ children, className, sidebar, ...props }) => (
  <div
    {...props}
    className={forceHiddenOverflow('flex w-full max-w-full min-w-full grow', 'min-h-0', className)}
  >
    {nodeHasRenderableContent(sidebar) ? (
      <SidebarContainer data-testid='main-sidebar'>{sidebar}</SidebarContainer>
    ) : null}
    <Content component='main'>{children}</Content>
  </div>
);
