import type { ReactElement } from 'react';

import type { SidebarItemDefinitions, SidebarSelectHandler } from './types';

import { SidebarItem } from './items';

export interface SidebarItemListProps<V extends string = string> {
  readonly items: SidebarItemDefinitions<V>;
  readonly onValueChange?: SidebarSelectHandler<V>;
}

/**
 * Renders a rail's items from their definitions, wiring each one's own handler and the rail's
 * together so an arrangement supplies a single `onValueChange` without every definition repeating
 * it.
 */
export const SidebarItemList = <V extends string>({
  items,
  onValueChange,
}: SidebarItemListProps<V>): ReactElement => (
  <>
    {items.map(item =>
      item.menu === undefined ? (
        <SidebarItem
          key={item.value}
          {...item}
          onSelect={(selected, event) => {
            item.onSelect?.(selected, event);
            onValueChange?.(selected);
          }}
        />
      ) : (
        <SidebarItem key={item.value} {...item} />
      ),
    )}
  </>
);
