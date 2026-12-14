import type { FC } from 'react';

import { Bell } from 'lucide-react';

import type { UserMessageQueueControlProps } from './types';

import { Status } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { Icon } from '../../icons/Icon';

export type UserMessageQueueIconButtonProps = UserMessageQueueControlProps;

const StatusBadgeTones: Record<`${Status}`, string> = {
  [Status.Empty]: 'bg-empty-vivid text-empty-on-vivid',
  [Status.Error]: 'bg-error-vivid text-error-on-vivid',
  [Status.Info]: 'bg-info-vivid text-info-on-vivid',
  [Status.Success]: 'bg-success-vivid text-success-on-vivid',
  [Status.Warning]: 'bg-warning-vivid text-warning-on-vivid',
};

export const UserMessageQueueIconButton: FC<UserMessageQueueIconButtonProps> = ({
  className,
  count,
  countBadge,
  countLabel,
  status,
  wiggleKey,
  ...props
}) => (
  <button
    data-count={count}
    type='button'
    {...props}
    className={cn(
      'group relative inline-flex size-9 shrink-0 items-center justify-center rounded-full',
      'cursor-pointer transition-colors outline-none',
      'hover:bg-surface-floating-hover focus-visible:ring-2 focus-visible:ring-ring/50',
      'data-[state=open]:bg-surface-floating-hover',
      className,
    )}
  >
    <Icon
      className={cn(
        'user-message-queue-wiggle size-5 transition-colors',
        'group-data-[state=open]:text-foreground',
        count === 0 ? 'text-foreground/50' : 'text-foreground/75',
      )}
      data-testid='user-message-queue-bell'
      icon={Bell}
      key={wiggleKey}
    />
    {count === 0 ? null : (
      <span
        aria-hidden
        className={cn(
          'absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full',
          'px-1 text-[10px] leading-none font-bold tabular-nums ring-2 ring-background',
          status === undefined ? 'bg-foreground text-background' : StatusBadgeTones[status],
        )}
        title={countLabel}
      >
        {countBadge}
      </span>
    )}
  </button>
);
