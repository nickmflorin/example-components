import type { FC } from 'react';

import { pruneObject } from '@example/lib/primitives';

import type { TabMenuEntry } from './types';
import type { DropdownMenuItemProps } from '../../menus/DropdownMenuItem';

import { cn } from '../../../lib';
import { StripCount } from '../../strips/StripCount';

import { useTabs } from './hooks/use-tabs';
import { TabIcon } from './TabIcon';
import { TabLabel } from './TabLabel';
import { TabMenuItemTarget } from './TabMenuItemTarget';

export interface TabOverflowMenuItemProps extends Omit<
  DropdownMenuItemProps,
  'asChild' | 'children' | 'description' | 'icon' | 'onSelect' | 'title' | 'trailing'
> {
  readonly isIconVisible: boolean;
  readonly tab: TabMenuEntry;
}

export const TabOverflowMenuItem: FC<TabOverflowMenuItemProps> = ({
  className,
  isIconVisible,
  tab,
  ...props
}) => {
  const { activeValue, isCompact, isNavigation, select } = useTabs();
  const isActive = activeValue === tab.value;
  const currentKind = isNavigation ? ('page' as const) : ('true' as const);
  const attributes = pruneObject({
    'aria-current': isActive ? currentKind : undefined,
    className: cn(
      'gap-2 border border-transparent px-4.5',
      isCompact ? 'py-1' : 'py-1.5',
      'text-muted-foreground data-[active]:text-foreground',
      className,
    ),
    'data-active': isActive ? '' : undefined,
    'data-value': tab.value,
  });
  const icon =
    tab.icon === undefined || !isIconVisible ? undefined : (
      <TabIcon className='[&>svg]:size-[13px]' icon={tab.icon} />
    );
  const title = (
    <TabLabel>
      <span>{tab.label}</span>
      {tab.count === undefined ? null : <StripCount count={tab.count} />}
    </TabLabel>
  );

  const handleSelect = () => {
    select(tab.value);
    tab.onSelect();
  };
  return (
    <TabMenuItemTarget
      {...props}
      {...attributes}
      icon={icon}
      onSelect={handleSelect}
      tab={tab}
      title={title}
    />
  );
};
