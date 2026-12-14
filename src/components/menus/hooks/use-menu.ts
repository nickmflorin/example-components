import { use } from 'react';

import type { MenuState } from '../context';

import { MenuContext } from '../context';

/**
 * Reads the enclosing menu's value and query.
 *
 * The menu owns both so a row can report its own selection and a list can filter itself, without
 * either being handed state by the caller that composed them.
 *
 * @throws {Error} If called outside a {@link Menu}.
 */
export const useMenu = (): MenuState => {
  const menu = use(MenuContext);
  if (menu === null) {
    throw new Error('useMenu requires a Menu');
  }
  return menu;
};
