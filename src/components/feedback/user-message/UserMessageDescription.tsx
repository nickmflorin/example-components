import type { ComponentProps, FC, ReactNode } from 'react';

import type { UserMessageAlignment, UserMessageDensity, UserMessageLayoutProps } from './types';

import { cn } from '../../../lib';

import { useUserMessageLayout } from './hooks';

export interface UserMessageDescriptionProps extends ComponentProps<'p'>, UserMessageLayoutProps {
  readonly children: ReactNode;
}

const DensityTypography: Record<UserMessageDensity, string> = {
  lg: 'text-[15px] leading-relaxed',
  md: 'text-sm leading-normal',
  responsive: cn(
    'text-xs leading-normal user-message-md:text-sm',
    'user-message-lg:text-[15px] user-message-lg:leading-relaxed',
  ),
  sm: 'text-xs leading-normal',
};

const AlignmentTexts: Record<UserMessageAlignment, string> = {
  center: 'text-center',
  left: 'text-left',
};

export const UserMessageDescription: FC<UserMessageDescriptionProps> = ({
  alignment,
  children,
  className,
  density,
  ...props
}) => {
  const appearance = useUserMessageLayout({ alignment, density });
  return (
    <p
      {...props}
      className={cn(
        'text-muted-foreground',
        DensityTypography[appearance.density],
        AlignmentTexts[appearance.alignment],
        className,
      )}
    >
      {children}
    </p>
  );
};
