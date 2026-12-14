import type { ComponentProps, FC } from 'react';

import { cn } from '../../../../lib';

export type SidebarItemDescriptionProps = ComponentProps<'span'>;

export const SidebarItemDescription: FC<SidebarItemDescriptionProps> = props => (
  <span
    {...props}
    className={cn(
      'text-xs text-muted-foreground font-medium',
      'group-data-[state=active]:text-sidebar-active-foreground/75',
      props.className,
    )}
  />
);
