import type { FC } from 'react';

import type { UserMessageDensity, UserMessageLayoutProps } from './types';
import type { ButtonProps } from '../../buttons/legacy/Button';

import { cn } from '@/lib';

import { Button } from '../../buttons/legacy/Button';

import { useUserMessageLayout } from './hooks';

export interface UserMessageActionButtonProps
  extends Omit<ButtonProps, 'variant'>, Pick<UserMessageLayoutProps, 'density'> {
  readonly variant?: 'default' | 'outline';
}

const DensityButtonSizes: Record<UserMessageDensity, ButtonProps['size']> = {
  lg: 'default',
  md: 'sm',
  responsive: 'xs',
  sm: 'xs',
};

const DensityButtonClassNames: Record<UserMessageDensity, string> = {
  lg: 'h-9 px-2.5 gap-1.5',
  md: 'h-8 px-2.5 gap-1.5',
  responsive: cn(
    'h-7 px-2.5 gap-1.5 user-message-md:h-8 user-message-md:text-sm',
    "user-message-md:[&_svg:not([class*='size-'])]:size-4 user-message-lg:h-9",
  ),
  sm: 'h-7 px-2.5 gap-1.5',
};

export const UserMessageActionButton: FC<UserMessageActionButtonProps> = ({
  density: densityProp,
  size,
  variant = 'default',
  ...props
}) => {
  const { density } = useUserMessageLayout({ density: densityProp });
  return (
    <Button
      {...props}
      className={cn(
        size === undefined ? DensityButtonClassNames[density] : null,
        'font-medium',
        props.className,
      )}
      size={size ?? DensityButtonSizes[density]}
      variant={variant}
    />
  );
};
