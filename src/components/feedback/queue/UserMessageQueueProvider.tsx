import type { FC, ReactNode } from 'react';
import { useReducer } from 'react';

import type { CreateUserMessageStoreOptions, UserMessageStore } from './user-message-store';

import { UserMessageQueueContext } from './context';
import { createUserMessageStore } from './user-message-store';

/**
 * Defines the props of {@link UserMessageQueueProvider}, stated rather than extended from an
 * element type because the provider renders no element of its own for a DOM surface to reach.
 */
export interface UserMessageQueueProviderProps extends CreateUserMessageStoreOptions {
  readonly children?: ReactNode;
}

export const UserMessageQueueProvider: FC<UserMessageQueueProviderProps> = ({
  children,
  fallbackQueue,
}) => {
  const store = useReducer(
    /* istanbul ignore next -- unreachable by construction: nothing dispatches, because the store is
       created once and never replaced. The reducer exists only to give `useReducer` the shape it
       requires, and it can be removed when the store stops being created through a reducer. */
    (current: UserMessageStore) => current,
    fallbackQueue,
    fallback => createUserMessageStore({ fallbackQueue: fallback }),
  )[0];
  return <UserMessageQueueContext value={store}>{children}</UserMessageQueueContext>;
};
