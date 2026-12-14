import type { ComponentProps, FC } from 'react';

import type { TabIconSource } from './types';

import { cn } from '../../../lib';
import { Icon } from '../../icons/Icon';

export interface TabIconProps extends Omit<ComponentProps<'span'>, 'children'> {
  readonly icon: TabIconSource;
}

export const TabIcon: FC<TabIconProps> = ({ className, icon, ...props }) => (
  <span
    {...props}
    className={cn(
      'inline-flex transition-colors duration-150',
      '[&>svg]:size-4 [&>svg]:stroke-[2.25]',
      className,
    )}
  >
    <Icon className='text-current' icon={icon} />
  </span>
);
