import type { ComponentProps, FC } from 'react';

import type { SidebarItemForm } from './types';

import { cn } from '../../../lib';

import { SidebarArrangement } from './context/sidebar';
import { useSidebar } from './hooks/use-sidebar';
import { sidebarRailInsetClasses } from './style';
import { SidebarItemVariant } from './types';

export type SidebarContentProps = ComponentProps<'div'>;

const RowGapClasses: Record<`${SidebarItemVariant}`, string> = {
  [SidebarItemVariant.Menu]: 'gap-0',
  [SidebarItemVariant.Navigation]: 'gap-2',
};

const insetClasses = (arrangement: SidebarArrangement, form: SidebarItemForm): string => {
  switch (arrangement) {
    case SidebarArrangement.Drawer:
      return 'px-0';
    case SidebarArrangement.Rail:
      return sidebarRailInsetClasses(form);
  }
};

export const SidebarContent: FC<SidebarContentProps> = ({ className, ...props }) => {
  const { form, itemVariant, type } = useSidebar();
  return (
    <div
      {...props}
      className={cn(
        'flex w-full flex-1 flex-col',
        RowGapClasses[itemVariant],
        insetClasses(type, form),
        'min-h-0 overflow-y-auto',
        className,
      )}
      data-slot='sidebar-content'
    />
  );
};
