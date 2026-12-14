import type { FC } from 'react';

import { Check, Info } from 'lucide-react';

import type { UserMessageQueueControlProps } from './types';

import { Status } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { DropdownButton } from '../../buttons/DropdownButton';
import { Icon } from '../../icons/Icon';
import { StatusIcon } from '../../statuses/StatusIcon';

export type UserMessageQueuePillButtonProps = UserMessageQueueControlProps;

const StatusTones: Record<`${Status}`, string> = {
  [Status.Empty]: 'border-empty-muted bg-empty-faint text-empty-strong hover:bg-empty-subtle',
  [Status.Error]: 'border-error-muted bg-error-faint text-error-strong hover:bg-error-subtle',
  [Status.Info]: 'border-info-muted bg-info-faint text-info-strong hover:bg-info-subtle',
  [Status.Success]: cn(
    'border-success-muted bg-success-faint text-success-strong',
    'hover:bg-success-subtle',
  ),
  [Status.Warning]: cn(
    'border-warning-muted bg-warning-faint text-warning-strong',
    'hover:bg-warning-subtle',
  ),
};

const StatusGlyphColors: Record<`${Status}`, string> = {
  [Status.Empty]: 'text-empty-vivid',
  [Status.Error]: 'text-error-vivid',
  [Status.Info]: 'text-info-vivid',
  [Status.Success]: 'text-success-vivid',
  [Status.Warning]: 'text-warning-vivid',
};

const NeutralTone = 'border-border bg-transparent text-foreground hover:bg-accent';

export const UserMessageQueuePillButton: FC<UserMessageQueuePillButtonProps> = ({
  className,
  count,
  countBadge: _countBadge,
  countLabel,
  status,
  wiggleKey,
  ...props
}) => (
  <DropdownButton
    color='neutral'
    data-count={count}
    type='button'
    variant='outlined'
    {...props}
    className={cn(
      'h-7 gap-1.5 rounded-full px-2.5 text-xs font-semibold shadow-none',
      status === undefined || count === 0 ? NeutralTone : StatusTones[status],
      className,
    )}
    icon={
      status === undefined || count === 0 ? (
        <Icon
          className='user-message-queue-wiggle text-muted-foreground'
          icon={count === 0 ? Check : Info}
          key={wiggleKey}
        />
      ) : (
        <StatusIcon
          className={cn('user-message-queue-wiggle', StatusGlyphColors[status])}
          key={wiggleKey}
          status={status}
        />
      )
    }
  >
    {countLabel}
  </DropdownButton>
);
