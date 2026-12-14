import type { ComponentProps, FC } from 'react';

import type { SidebarItemForm } from './types';

import { cn } from '../../../lib';

import { useSidebar } from './hooks/use-sidebar';
import { sidebarRailInsetClasses } from './style';
import { SidebarItemVariant } from './types';

export type SidebarFooterProps = ComponentProps<'div'>;

const FooterInsetClasses: Record<`${SidebarItemVariant}`, (form: SidebarItemForm) => string> = {
  [SidebarItemVariant.Menu]: sidebarRailInsetClasses,
  [SidebarItemVariant.Navigation]: () => 'px-2',
};

export const SidebarFooter: FC<SidebarFooterProps> = ({ className, ...props }) => {
  const { form, itemVariant } = useSidebar();
  return (
    <div
      {...props}
      className={cn(
        'mt-auto flex w-full flex-col gap-1',
        FooterInsetClasses[itemVariant](form),
        className,
      )}
      data-slot='sidebar-footer'
    />
  );
};
