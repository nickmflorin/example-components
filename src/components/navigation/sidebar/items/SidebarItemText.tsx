import type { ComponentProps, FC } from 'react';

import { cn } from '../../../../lib';

/**
 * Defines the color applied to the text of a {@link SidebarItemText} in different states of its
 * parent {@link SidebarItem}.
 */
type SidebarItemTextTone = 'foreground' | 'muted';

interface SidebarItemTextProps extends ComponentProps<'span'> {
  /**
   * Defines the {@link SidebarItemTextTone} to use when the parent {@link SidebarItem} is in its
   * foreground state (not hovered or active).
   *
   * @default 'muted'
   */
  readonly defaultTone?: SidebarItemTextTone;
  /**
   * Defines the {@link SidebarItemTextTone} to use when the parent {@link SidebarItem} is hovered
   * and not active.
   *
   * @default 'foreground'
   */
  readonly hoveredTone?: SidebarItemTextTone;
}

const ToneClassNames: Record<SidebarItemTextTone, string> = {
  foreground: 'text-foreground',
  muted: 'text-muted-foreground',
};

const ToneHoverClassNames: Record<SidebarItemTextTone, string> = {
  foreground: 'group-data-[state=inactive]:group-hover:text-foreground',
  muted: 'group-data-[state=inactive]:group-hover:text-muted-foreground',
};

export const SidebarItemText: FC<SidebarItemTextProps> = ({
  defaultTone = 'muted',
  hoveredTone = 'foreground',
  ...props
}) => (
  <span
    {...props}
    className={cn(
      'transition-colors duration-100',
      ToneClassNames[defaultTone],
      ToneHoverClassNames[hoveredTone],
      'group-data-[state=active]:text-sidebar-active-foreground',
      props.className,
    )}
  >
    {props.children}
  </span>
);
