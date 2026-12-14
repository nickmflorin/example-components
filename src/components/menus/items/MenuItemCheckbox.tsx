import type { FC } from 'react';

import { CheckIcon } from 'lucide-react';

import type { MenuItemMarkGlyphProps } from './types';

import { CheckboxSize, IconSize } from '../../../appearance/enums';
import { CheckboxSizeClasses } from '../../../appearance/sizes';
import { cn } from '../../../lib';
import { Icon } from '../../icons/Icon';

export type MenuItemCheckboxProps = MenuItemMarkGlyphProps;

export const MenuItemCheckbox: FC<MenuItemCheckboxProps> = ({
  className,
  isSelected,
  ...props
}) => (
  <span
    {...props}
    className={cn(
      'flex shrink-0 items-center justify-center',
      CheckboxSizeClasses[CheckboxSize.Xs].box,
      {
        'border-input-border': !isSelected,
        'border-primary bg-primary text-primary-foreground': isSelected,
      },
      className,
    )}
  >
    {isSelected ? <Icon icon={CheckIcon} size={IconSize.Xs} /> : null}
  </span>
);
