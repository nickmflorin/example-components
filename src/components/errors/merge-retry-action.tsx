import type { ReactNode } from 'react';
import { cloneElement, isValidElement } from 'react';

import type { UserMessageActionsProps } from '@/components/feedback/user-message/UserMessageActions';
import { UserMessageActions } from '@/components/feedback/user-message/UserMessageActions';

/**
 * Joins a retry action with a caller's actions into the one {@link UserMessageActions} row a
 * message slots, with the retry action first.
 */
export const mergeRetryAction = (actions: ReactNode, retry: ReactNode): ReactNode => {
  if (retry === null) {
    return actions;
  }
  if (isValidElement<UserMessageActionsProps>(actions) && actions.type === UserMessageActions) {
    return cloneElement(actions, undefined, retry, actions.props.children);
  }
  return (
    <UserMessageActions>
      {retry}
      {actions}
    </UserMessageActions>
  );
};
