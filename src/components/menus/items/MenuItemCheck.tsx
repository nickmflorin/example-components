import type { FC } from 'react';

import { CheckIcon } from 'lucide-react';

import type { MenuItemMarkGlyphProps } from './types';

import { IconSize } from '../../../appearance/enums';
import { cn } from '../../../lib';
import { Icon } from '../../icons/Icon';

export type MenuItemCheckProps = MenuItemMarkGlyphProps;

export const MenuItemCheck: FC<MenuItemCheckProps> = ({ className, isSelected, ...props }) => (
  <span {...props} className={cn('flex size-4 shrink-0 items-center justify-center', className)}>
    {isSelected ? <Icon icon={CheckIcon} size={IconSize.Md} /> : null}
  </span>
);
