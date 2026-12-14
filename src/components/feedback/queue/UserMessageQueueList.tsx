import type { ComponentProps, FC } from 'react';
import { useEffect, useId, useRef, useState } from 'react';

import { DateTime } from 'luxon';

import type { UserMessageQueueLabels, UserMessageQueueName } from './types';
import type { UserMessageQueueEntry } from './user-message-store';

import { cn } from '../../../lib';
import { Badge } from '../../badges/legacy/Badge';
import { Button } from '../../buttons/legacy/Button';
import { useUserMessageQueue } from '../hooks';
import { UserMessage } from '../user-message/UserMessage';
import { UserMessageCloseButton } from '../user-message/UserMessageCloseButton';

import { UserMessageQueueListItem } from './UserMessageQueueListItem';

export interface UserMessageQueueListProps extends ComponentProps<'section'> {
  readonly entries: readonly UserMessageQueueEntry[];
  readonly labels: UserMessageQueueLabels;
  /**
   * The handler invoked when the reader asks for the list to close.
   */
  readonly onClose: () => void;
  readonly queue: UserMessageQueueName;
}

const AgeTickMs = 30_000;

export const UserMessageQueueList: FC<UserMessageQueueListProps> = ({
  className,
  entries,
  labels,
  onClose,
  queue,
  ...props
}) => {
  const headingId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const { dismissAll } = useUserMessageQueue();
  const [now, setNow] = useState(() => DateTime.now());
  const isEmpty = entries.length === 0;
  useEffect(() => {
    const interval = setInterval(() => setNow(DateTime.now()), AgeTickMs);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    if (isEmpty && document.activeElement === document.body) {
      closeRef.current?.focus();
    }
  }, [isEmpty]);
  return (
    <section aria-labelledby={headingId} {...props} className={cn('flex flex-col', className)}>
      <header className='flex items-center justify-between gap-3 border-b px-4 py-2.5'>
        <div className='flex items-center gap-2'>
          <p className='text-sm font-semibold' id={headingId}>
            {labels.heading}
          </p>
          <Badge variant='count'>{entries.length}</Badge>
        </div>
        <UserMessageCloseButton
          aria-label={labels.close}
          density='sm'
          onClick={onClose}
          ref={closeRef}
        />
      </header>
      {isEmpty ? (
        <div className='px-4 py-6'>
          <UserMessage
            className='mx-auto'
            density='sm'
            status='empty'
            title={labels.emptyTitle}
            variant='ghost'
          >
            {labels.emptyDescription}
          </UserMessage>
        </div>
      ) : (
        <>
          <ul className='flex min-h-0 flex-col divide-y overflow-y-auto'>
            {entries.map(entry => (
              <UserMessageQueueListItem entry={entry} key={entry.key} labels={labels} now={now} />
            ))}
          </ul>
          <footer className='border-t px-4 py-3'>
            <Button
              className='w-full'
              onClick={() => dismissAll(queue)}
              size='sm'
              variant='outline'
            >
              {labels.dismissAll}
            </Button>
          </footer>
        </>
      )}
    </section>
  );
};
