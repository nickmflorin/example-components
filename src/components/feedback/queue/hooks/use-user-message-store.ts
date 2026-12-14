import { use } from 'react';

import type { UserMessageStore } from '../user-message-store';

import { UserMessageQueueContext } from '../context';

export const useUserMessageStore = (): UserMessageStore => {
  const store = use(UserMessageQueueContext);
  if (store === null) {
    throw new Error('A user message queue was read outside a UserMessageQueueProvider.');
  }
  return store;
};
