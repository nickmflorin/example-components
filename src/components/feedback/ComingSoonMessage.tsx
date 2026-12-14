import type { FC, ReactNode } from 'react';

import type { UserMessageProps } from './user-message/UserMessage';

import { UserMessage } from './user-message/UserMessage';
import { UserMessageDescription } from './user-message/UserMessageDescription';
import { UserMessageTitle } from './user-message/UserMessageTitle';

export interface ComingSoonMessageProps extends Omit<UserMessageProps, 'children' | 'title'> {
  readonly description?: ReactNode;
  readonly title: ReactNode;
}

export const ComingSoonMessage: FC<ComingSoonMessageProps> = ({
  description,
  renderTitle,
  title,
  ...props
}) => (
  <UserMessage
    isFullView
    status='info'
    tone='neutral'
    variant='ghost'
    {...props}
    data-slot='coming-soon-message'
    title={<UserMessageTitle render={renderTitle}>{title}</UserMessageTitle>}
  >
    {description === undefined ? null : (
      <UserMessageDescription>{description}</UserMessageDescription>
    )}
  </UserMessage>
);
