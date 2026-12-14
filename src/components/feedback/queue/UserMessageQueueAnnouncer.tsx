import type { FC } from 'react';

import type { UserMessageQueueLabels, UserMessageQueueName } from './types';

import { useUserMessageQueueEntries } from './hooks';

export interface UserMessageQueueAnnouncerProps {
  readonly labels: UserMessageQueueLabels;
  readonly queue: UserMessageQueueName;
}

export const UserMessageQueueAnnouncer: FC<UserMessageQueueAnnouncerProps> = ({
  labels,
  queue,
}) => {
  const { entries, newest } = useUserMessageQueueEntries(queue);
  return (
    <span aria-live='polite' className='sr-only' role='status'>
      {newest === undefined ? null : (
        <>
          {labels.count(entries.length)}. {newest.content.title}
        </>
      )}
    </span>
  );
};
