import type { FC } from 'react';

import type { DistributiveOmit } from '@example/lib/types';

import type { AvatarProps } from '../../avatars';

import { Avatar, AvatarSize } from '../../avatars';

export type MenuItemAvatarProps = DistributiveOmit<AvatarProps, 'size'>;

export const MenuItemAvatar: FC<MenuItemAvatarProps> = props => (
  <Avatar {...props} aria-hidden size={AvatarSize.Xxs} />
);
