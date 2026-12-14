import { useEffect, useState } from 'react';

import type { UserMessageQueueLabels, UserMessageQueueName } from '../types';

import { useUserMessageQueueEntries } from './use-user-message-queue-entries';
import { useUserMessageStore } from './use-user-message-store';

const toCountLabel = (labels: UserMessageQueueLabels, count: number, maxCount: number): string => {
  if (count === 0) {
    return labels.countNone;
  }
  return count > maxCount ? labels.countOver(maxCount) : labels.count(count);
};

/**
 * Registers a queue's trigger with the message store and derives the control props and entries the
 * trigger shows.
 */
export const useUserMessageQueueControl = ({
  labels,
  maxCount = 5,
  queue,
}: {
  readonly labels: UserMessageQueueLabels;
  readonly maxCount?: number;
  readonly queue: UserMessageQueueName;
}) => {
  const store = useUserMessageStore();
  useEffect(() => store.registerTrigger(queue), [queue, store]);
  const { entries, newest } = useUserMessageQueueEntries(queue);
  const [wiggleKey, setWiggleKey] = useState(newest?.occurrence ?? 0);
  if (newest !== undefined && newest.occurrence > wiggleKey) {
    setWiggleKey(newest.occurrence);
  }
  const count = entries.length;
  const first = entries.at(0);
  const status = first?.content.status;
  const countLabel = toCountLabel(labels, count, maxCount);
  return {
    controlProps: {
      'aria-label': labels.trigger(countLabel, status),
      count,
      countBadge: count > maxCount ? `${maxCount}+` : String(count),
      countLabel,
      status,
      wiggleKey,
    },
    entries,
  };
};
