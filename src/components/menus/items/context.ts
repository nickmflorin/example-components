import { createContext } from 'react';

import type { MenuItemSettings } from './types';

/**
 * Defines the context a list row reads its sizing and its selection settings from, which shows no
 * selection where no layer sets one.
 */
export const MenuItemSettingsContext = createContext<MenuItemSettings>({ selection: null });
