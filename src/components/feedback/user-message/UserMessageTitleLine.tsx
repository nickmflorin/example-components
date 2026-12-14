import type { ComponentProps, FC } from 'react';

import type { UserMessageLayoutProps } from './types';

import { cn } from '../../../lib';

import { UserMessageTitleMetrics } from './constants';
import { useUserMessageLayout } from './hooks';

export interface UserMessageTitleLineProps
  extends ComponentProps<'span'>, Pick<UserMessageLayoutProps, 'density'> {}

export const UserMessageTitleLine: FC<UserMessageTitleLineProps> = ({
  className,
  density: densityProp,
  ...props
}) => {
  const { density } = useUserMessageLayout({ density: densityProp });
  return (
    <span
      {...props}
      className={cn(
        'flex h-[1lh] shrink-0 items-center',
        UserMessageTitleMetrics[density],
        className,
      )}
    />
  );
};
