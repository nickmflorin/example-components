import type { ComponentProps, FC } from 'react';

import { Menu } from 'lucide-react';

import { cn } from '../../../lib';
import { Button } from '../../buttons/legacy/Button';

import { useSidebarState } from './hooks';

export type SidebarTriggerProps = Omit<ComponentProps<typeof Button>, 'children' | 'onClick'>;
export const SidebarTrigger: FC<SidebarTriggerProps> = ({
  className,
  size = 'icon',
  variant = 'ghost',
  ...props
}) => {
  const { toggle } = useSidebarState();
  return (
    <Button
      {...props}
      className={cn(
        'size-11 shrink-0 rounded-md border border-transparent',
        'transition-[background-color,box-shadow,transform] duration-100',
        'hover:bg-sidebar-hover dark:hover:bg-sidebar-hover',
        'active:translate-y-[0.5px] active:bg-sidebar-pressed',
        className,
      )}
      data-slot='sidebar-trigger'
      icon={<Menu className='size-5' />}
      onClick={toggle}
      size={size}
      variant={variant}
    />
  );
};
