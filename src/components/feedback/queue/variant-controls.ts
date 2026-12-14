import type { FC } from 'react';

import type { UserMessageQueueControlProps, UserMessageQueueTriggerVariant } from './types';

import { UserMessageQueueIconButton } from './UserMessageQueueIconButton';
import { UserMessageQueuePillButton } from './UserMessageQueuePillButton';

/**
 * Defines the control component each trigger variant draws.
 */
export const VariantControls: Record<
  UserMessageQueueTriggerVariant,
  FC<UserMessageQueueControlProps>
> = {
  icon: UserMessageQueueIconButton,
  pill: UserMessageQueuePillButton,
};
