import type { FC, ReactElement, ReactNode } from 'react';
import { cloneElement } from 'react';

import type { TabMenuEntry } from './types';
import type { DropdownMenuItemProps } from '../../menus/DropdownMenuItem';

import { DropdownMenuItem } from '../../menus/DropdownMenuItem';

const tabMenuTargetOf = (tab: TabMenuEntry, content: ReactNode): null | ReactElement => {
  if (tab.render !== undefined) {
    return cloneElement(tab.render, undefined, content);
  }
  if (tab.href !== undefined) {
    return <a href={tab.href}>{content}</a>;
  }
  return null;
};

export interface TabMenuItemTargetProps extends Omit<
  DropdownMenuItemProps,
  'asChild' | 'children' | 'description' | 'icon' | 'title' | 'trailing'
> {
  readonly icon: ReactNode;
  readonly tab: TabMenuEntry;
  readonly title: ReactNode;
}

export const TabMenuItemTarget: FC<TabMenuItemTargetProps> = ({ icon, tab, title, ...props }) => {
  const target = tabMenuTargetOf(
    tab,
    <>
      {icon}
      {title}
    </>,
  );
  if (target === null) {
    return <DropdownMenuItem {...props} icon={icon} title={title} />;
  }
  return (
    <DropdownMenuItem {...props} asChild>
      {target}
    </DropdownMenuItem>
  );
};
