import type { ComponentProps, FC, ReactNode } from 'react';

import type { UserMessageAlignment, UserMessageDensity, UserMessageLayoutProps } from './types';

import { cn } from '../../../lib';

import { useUserMessageLayout } from './hooks';

export interface UserMessageActionsProps extends ComponentProps<'div'>, UserMessageLayoutProps {
  readonly children: ReactNode;
}

const DensityGaps: Record<UserMessageDensity, string> = {
  lg: 'gap-3',
  md: 'gap-2',
  responsive: 'gap-1.5 user-message-md:gap-2 user-message-lg:gap-3',
  sm: 'gap-1.5',
};

const AlignmentJustifications: Record<UserMessageAlignment, string> = {
  center: 'justify-center',
  left: 'justify-start',
};

export const UserMessageActions: FC<UserMessageActionsProps> = ({
  alignment,
  children,
  className,
  density,
  ...props
}) => {
  const appearance = useUserMessageLayout({ alignment, density });
  return (
    <div
      {...props}
      className={cn(
        'flex flex-wrap items-center',
        DensityGaps[appearance.density],
        AlignmentJustifications[appearance.alignment],
        className,
      )}
    >
      {children}
    </div>
  );
};
