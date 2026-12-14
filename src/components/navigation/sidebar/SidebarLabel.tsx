import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

import { useSidebar } from './hooks';
import { sidebarItemFormHasPart, SidebarItemPart } from './types';

export type SidebarLabelProps = ComponentProps<'p'>;

export const SidebarLabel: FC<SidebarLabelProps> = ({ className, ...props }) => {
  const { form } = useSidebar();
  return (
    <p
      {...props}
      className={cn(
        'px-4 mt-3 mb-4 text-xs font-semibold text-foreground uppercase',
        'tracking-[0.16em]',
        { 'sr-only': !sidebarItemFormHasPart(form, SidebarItemPart.Label) },
        className,
      )}
      data-slot='sidebar-label'
    />
  );
};
