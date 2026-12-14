import type { FC, ReactNode } from 'react';
import { useMemo } from 'react';

import type { UserMessageAlignment, UserMessageDensity, UserMessageTone } from './types';
import type { Status } from '../../../appearance/enums';

import { UserMessageToneTints } from './constants';
import { UserMessageContext } from './context';

export interface UserMessageProviderProps {
  /**
   * The layout: a centred stack with the badge above the text, or a left-aligned row with the badge
   * beside it.
   *
   * @default 'center'
   */
  readonly alignment?: UserMessageAlignment;
  readonly children?: ReactNode;
  /**
   * The size the message is drawn at: its padding, its type, the spacing between its parts, and the
   * size of its badge and its buttons.
   *
   * The `responsive` density steps between the three sizes with the box the message sits in (both
   * axes for a full-view message, the width alone for one drawn in line).
   *
   * @default 'responsive'
   */
  readonly density?: UserMessageDensity;
  /**
   * The status that picks the badge's default glyph and the colour
   * {@link UserMessageProviderProps.tone} applies, and announces the message through `role='alert'`
   * for an error or a warning and through `role='status'` otherwise.
   */
  readonly status?: `${Status}`;
  /**
   * The id the message's title carries, which the message names itself by.
   */
  readonly titleId?: string;
  /**
   * The extent to which the status colours the message: the badge, the title, and a card's border
   * and background, or none of them, leaving the status to choose only the glyph and the
   * live-region role.
   *
   * @default 'status'
   */
  readonly tone?: UserMessageTone;
}

export const UserMessageProvider: FC<UserMessageProviderProps> = ({
  alignment = 'center',
  children,
  density = 'responsive',
  status,
  titleId,
  tone = 'status',
}) => {
  const isTinted = UserMessageToneTints[tone];
  const appearance = useMemo(
    () => ({ alignment, density, isTinted, status, titleId }),
    [alignment, density, isTinted, status, titleId],
  );
  return <UserMessageContext value={appearance}>{children}</UserMessageContext>;
};
