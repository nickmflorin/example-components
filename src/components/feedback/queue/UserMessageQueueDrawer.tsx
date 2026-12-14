import type { FC } from 'react';

import type { UserMessageQueueLabels, UserMessageQueueName } from './types';
import type { UserMessageQueueEntry } from './user-message-store';

import { Drawer } from '../../drawers/Drawer';
import { DrawerContent } from '../../drawers/DrawerContent';
import { DrawerTitle } from '../../drawers/DrawerTitle';

import { UserMessageQueueList } from './UserMessageQueueList';

export interface UserMessageQueueDrawerProps {
  readonly entries: readonly UserMessageQueueEntry[];
  readonly labels: UserMessageQueueLabels;
  readonly onClose: () => void;
  readonly queue: UserMessageQueueName;
}

export const UserMessageQueueDrawer: FC<UserMessageQueueDrawerProps> = ({
  entries,
  labels,
  onClose,
  queue,
}) => (
  <Drawer onOpenChange={onClose} open>
    <DrawerContent aria-describedby={undefined}>
      <DrawerTitle className='sr-only'>{labels.heading}</DrawerTitle>
      <UserMessageQueueList
        className='min-h-0 grow'
        entries={entries}
        labels={labels}
        onClose={onClose}
        queue={queue}
      />
    </DrawerContent>
  </Drawer>
);
