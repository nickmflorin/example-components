import type { FC } from 'react';

import { X } from 'lucide-react';

import type { UserMessageDensity, UserMessageLayoutProps } from './types';
import type { ButtonProps } from '../../buttons/legacy/Button';

import { cn } from '../../../lib';
import { Button } from '../../buttons/legacy/Button';

import { useUserMessageLayout } from './hooks';

export interface UserMessageCloseButtonProps
  extends Omit<ButtonProps, 'children' | 'icon'>, Pick<UserMessageLayoutProps, 'density'> {}

const DensityButtonSizes: Record<UserMessageDensity, ButtonProps['size']> = {
  lg: 'icon-sm',
  md: 'icon-sm',
  responsive: 'icon-xs',
  sm: 'icon-xs',
};

/**
 * Defines what a responsive button restores of the larger icon size as it steps up, since the
 * button size itself cannot follow a container.
 */
const DensityButtonSteps: Record<UserMessageDensity, string> = {
  lg: '',
  md: '',
  responsive: "user-message-md:size-8 user-message-md:[&_svg:not([class*='size-'])]:size-4",
  sm: '',
};

export const UserMessageCloseButton: FC<UserMessageCloseButtonProps> = ({
  className,
  density: densityProp,
  ...props
}) => {
  const { density } = useUserMessageLayout({ density: densityProp });
  return (
    <Button
      aria-label='Close'
      size={DensityButtonSizes[density]}
      type='button'
      variant='ghost'
      {...props}
      className={cn(
        'rounded-full text-muted-foreground hover:bg-surface-floating-hover hover:text-foreground',
        'dark:hover:bg-surface-floating-hover',
        DensityButtonSteps[density],
        className,
      )}
      icon={X}
    />
  );
};
