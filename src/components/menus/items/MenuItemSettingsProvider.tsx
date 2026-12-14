import type { FC, ReactNode } from 'react';
import { use, useMemo } from 'react';

import { pruneObject } from '@example/lib/primitives';

import type { MenuItemSelection, MenuItemSettings, MenuItemSizing } from './types';

import { MenuItemSettingsContext } from './context';

export interface MenuItemSettingsProviderProps extends MenuItemSizing {
  readonly children: ReactNode;
  /**
   * How the rows beneath show that their item is selected, null for no selection, or the parent
   * layer's where absent.
   */
  readonly selection?: MenuItemSelection | null;
}

export const MenuItemSettingsProvider: FC<MenuItemSettingsProviderProps> = ({
  children,
  itemClassName,
  itemHeight,
  minItemHeight,
  selection,
}) => {
  const parent = use(MenuItemSettingsContext);
  const settings = useMemo<MenuItemSettings>(
    () => ({
      ...parent,
      ...pruneObject({ itemClassName, itemHeight, minItemHeight, selection }),
    }),
    [itemClassName, itemHeight, minItemHeight, parent, selection],
  );
  return <MenuItemSettingsContext value={settings}>{children}</MenuItemSettingsContext>;
};
