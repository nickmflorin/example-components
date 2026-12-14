import type { FC, ReactNode } from 'react';
import { useMemo, useState } from 'react';

import type { UseInputValueParams } from '../../input/hooks/use-input-value';
import type { MenuState } from '../context';

import { useInputValue } from '../../input/hooks/use-input-value';
import { MenuContext } from '../context';

type MenuValue = MenuState['value'];

export interface MenuProviderProps extends Omit<UseInputValueParams<MenuValue>, 'defaultValue'> {
  readonly children: ReactNode;
  /**
   * The selection the menu opens on while uncontrolled. The menu ignores it once
   * {@link MenuProviderProps.value} is passed.
   *
   * @default null
   */
  readonly defaultValue?: MenuValue;
}

export const MenuProvider: FC<MenuProviderProps> = ({
  children,
  defaultValue = null,
  ...props
}) => {
  const [query, setQuery] = useState('');
  const [value, select] = useInputValue<MenuValue>({ ...props, defaultValue });

  const menu = useMemo(
    () => ({
      normalizedQuery: query.trim().toLowerCase(),
      query,
      select,
      setQuery,
      value,
    }),
    [query, select, value],
  );
  return <MenuContext value={menu}>{children}</MenuContext>;
};
