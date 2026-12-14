import type { ComponentProps, FC } from 'react';

import type {
  UserMessageQueueLabels,
  UserMessageQueueName,
  UserMessageQueueTriggerVariant,
} from './types';

import { UserMessageQueueAnnouncer } from './UserMessageQueueAnnouncer';
import { UserMessageQueuePopoverTrigger } from './UserMessageQueuePopoverTrigger';

export interface UserMessageQueueTriggerProps extends Omit<
  ComponentProps<'button'>,
  'children' | 'color'
> {
  /**
   * Whether the trigger stays present while its queue lists nothing, drawn with no count to show.
   *
   * @default false
   */
  readonly isShownWhenEmpty?: boolean;
  readonly labels: UserMessageQueueLabels;
  /**
   * The largest count the trigger shows as a number; a longer queue is shown as this limit with a
   * trailing plus.
   *
   * @default 5
   */
  readonly maxCount?: number;
  readonly queue: UserMessageQueueName;
  readonly variant: UserMessageQueueTriggerVariant;
}

export const UserMessageQueueTrigger: FC<UserMessageQueueTriggerProps> = props => (
  <>
    <UserMessageQueueAnnouncer labels={props.labels} queue={props.queue} />
    <UserMessageQueuePopoverTrigger {...props} />
  </>
);
