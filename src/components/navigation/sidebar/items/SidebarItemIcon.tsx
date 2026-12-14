import type { ComponentProps, FC } from 'react';

import type { SidebarIconSource } from '../types';

import { cn } from '../../../../lib';
import { Icon } from '../../../icons/Icon';

import { SidebarItemText } from './SidebarItemText';

export interface SidebarItemIconProps extends Omit<ComponentProps<'span'>, 'children'> {
  readonly icon: SidebarIconSource;
}

export const SidebarItemIcon: FC<SidebarItemIconProps> = ({ className, icon, ...props }) => (
  <SidebarItemText
    {...props}
    className={cn(
      'flex size-9 shrink-0 items-center justify-center rounded-md',
      '[&>svg]:size-5 [&>svg]:stroke-2',
      className,
    )}
  >
    <Icon icon={icon} />
  </SidebarItemText>
);
