import type { ComponentProps, FC } from 'react';

import type { SidebarWidth } from './types';

import { cn } from '../../../lib';

import { resolveSidebarWidth } from './types';

export interface SidebarInsetFrameProps extends ComponentProps<'div'> {
  /**
   * Whether the {@link Sidebar} is rendered in an inset frame, which detaches the {@link Sidebar}
   * from the left, bottom and top edges of its container and gives it a more "detached" appearance.
   */
  readonly isInset?: boolean;
  /**
   * The width the {@link Sidebar} renders at.
   *
   * Left off, no width is written and the rail takes whatever its classes give it, which is how a
   * rail states a width that changes with the viewport: this value is an inline style, so it can
   * carry no media query and would beat a class that tried to.
   *
   * When the {@link Sidebar} is rendered with the {@link SidebarProps.isInset} prop set to true,
   * the {@link SidebarWidth} represents the width of the inset {@link Sidebar} *and* the left
   * padding between the left edge of the screen and the left edge of the {@link Sidebar}. If the
   * {@link Sidebar} is not inset, the {@link SidebarWidth} represents only the width of the
   * {@link Sidebar}.
   */
  readonly width?: SidebarWidth;
}
export const SidebarInsetFrame: FC<SidebarInsetFrameProps> = ({
  children,
  isInset = false,
  style,
  width,
  ...props
}) => {
  if (isInset) {
    return (
      <div
        {...props}
        className={cn('py-2 pl-2 shrink-0', props.className)}
        style={{ ...style, ...(width === undefined ? {} : { width: resolveSidebarWidth(width) }) }}
      >
        {children}
      </div>
    );
  }
  return children;
};
