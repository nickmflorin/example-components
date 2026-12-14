import type { UserMessageStore } from '../queue/user-message-store';

import { useUserMessageStore } from '../queue/hooks';

/**
 * Defines the operations a component outside a render uses to send messages to the queues and to
 * take them away again.
 */
export type UserMessageQueueHandle = Pick<
  UserMessageStore,
  'dismiss' | 'dismissAll' | 'dispatch' | 'resolve'
>;

/**
 * Returns the handle of the nearest {@link UserMessageQueueProvider}, which keeps its identity for
 * the provider's lifetime.
 */
export const useUserMessageQueue = (): UserMessageQueueHandle => useUserMessageStore();
