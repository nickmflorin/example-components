import type { ComponentProps, FC } from 'react';

import type { MenuProviderProps } from './providers/MenuProvider';

import { cn } from '../../lib';

import { MenuItemSettingsProvider } from './items/MenuItemSettingsProvider';
import { SelectionMark, SelectionMarkSide } from './items/types';
import { MenuProvider } from './providers/MenuProvider';

const MenuSelection = {
  isSelectedTinted: false,
  selectionMark: SelectionMark.Check,
  selectionMarkSide: SelectionMarkSide.End,
} as const;

export type MenuProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  Omit<MenuProviderProps, 'children'>;

export const Menu: FC<MenuProps> = ({
  children,
  className,
  defaultValue,
  isOptimistic,
  onChange,
  value,
  ...props
}) => (
  <MenuProvider
    defaultValue={defaultValue}
    isOptimistic={isOptimistic}
    onChange={onChange}
    value={value}
  >
    <div {...props} className={cn('flex flex-col gap-2 p-2', className)} data-slot='menu'>
      <MenuItemSettingsProvider selection={MenuSelection}>{children}</MenuItemSettingsProvider>
    </div>
  </MenuProvider>
);
