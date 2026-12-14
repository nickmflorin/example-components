import type { ComponentProps, FC } from 'react';

import { DateTime } from 'luxon';

import type { UserMessageQueueLabels } from './types';
import type { UserMessageQueueEntry } from './user-message-store';

import { cn } from '../../../lib';
import { nodeHasRenderableContent } from '../../../lib/react/react-nodes';
import { useUserMessageQueue } from '../hooks';
import { UserMessage } from '../user-message/UserMessage';

export interface UserMessageQueueListItemProps extends ComponentProps<'li'> {
  readonly entry: UserMessageQueueEntry;
  readonly labels: Pick<UserMessageQueueLabels, 'dismiss' | 'raisedAgo'>;
  /**
   * The instant the entry's age is measured against, shared by every row so that they agree.
   */
  readonly now: DateTime;
}

export const UserMessageQueueListItem: FC<UserMessageQueueListItemProps> = ({
  className,
  entry,
  labels,
  now,
  ...props
}) => {
  const { dismiss } = useUserMessageQueue();
  return (
    <li {...props} className={cn('px-4 py-3', className)}>
      <UserMessage
        {...entry.content}
        alignment='left'
        closeLabel={entry.content.closeLabel ?? labels.dismiss}
        density='sm'
        eyebrow={
          <span className='block text-[11px] leading-4 text-muted-foreground'>
            {nodeHasRenderableContent(entry.content.scope) ? (
              <>
                <span className='text-[11px] leading-4 font-semibold tracking-wide uppercase'>
                  {entry.content.scope}
                </span>
                {' · '}
              </>
            ) : null}
            {labels.raisedAgo(now.diff(DateTime.min(now, entry.raisedAt)))}
          </span>
        }
        isClosable
        isIconCircled={false}
        onClose={() => dismiss(entry.key)}
        role='group'
        variant='ghost'
      />
    </li>
  );
};
