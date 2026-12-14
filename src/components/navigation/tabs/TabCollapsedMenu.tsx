import type { ComponentProps, FC } from 'react';
import { useState } from 'react';

import type { TabMenuEntry } from './types';

import { cn } from '../../../lib';
import { inputSurfaceClasses, InputSurfaceFocus } from '../../../style/input-surface';
import { PressableClasses } from '../../buttons/style';
import { ChevronIcon } from '../../icons/ChevronIcon';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '../../menus/DropdownMenu';

import { useTabs } from './hooks/use-tabs';
import { TabIcon } from './TabIcon';
import { TabOverflowMenuItem } from './TabOverflowMenuItem';

export interface TabCollapsedMenuProps extends Omit<
  ComponentProps<typeof DropdownMenuTrigger>,
  'children'
> {
  /**
   * The More label the trigger shows when no tab is active.
   */
  readonly label: string;
  readonly tabs: readonly TabMenuEntry[];
}

export const TabCollapsedMenu: FC<TabCollapsedMenuProps> = ({
  className,
  label,
  tabs,
  ...props
}) => {
  const { activeValue, isCompact, isNavigation } = useTabs();
  const [isOpen, setIsOpen] = useState(false);
  const hasActiveTab = tabs.some(tab => tab.value === activeValue);
  return (
    <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
      <DropdownMenuTrigger
        {...props}
        className={cn(
          'group relative inline-flex cursor-pointer items-center justify-start gap-2',
          'whitespace-nowrap',
          PressableClasses,
          inputSurfaceClasses({ focus: InputSurfaceFocus.Self, height: 'row' }),
          'leading-5 text-foreground',
          isCompact ? 'px-3' : 'px-4',
          className,
        )}
        data-slot='tab'
        data-strip-collapsed
        {...(isNavigation ? {} : { 'aria-selected': hasActiveTab, role: 'tab', tabIndex: 0 })}
      >
        <span className='grid justify-items-start text-left leading-5'>
          <span
            aria-hidden={hasActiveTab}
            className={cn('[grid-area:1/1]', { invisible: hasActiveTab })}
          >
            {label}
          </span>
          {tabs.map(tab => (
            <span
              aria-hidden={tab.value !== activeValue}
              className={cn('inline-flex items-center gap-2 [grid-area:1/1]', {
                invisible: tab.value !== activeValue,
              })}
              key={tab.value}
            >
              {tab.icon === undefined ? null : (
                <TabIcon className='[&>svg]:size-[13px]' icon={tab.icon} />
              )}
              {tab.label}
            </span>
          ))}
        </span>
        <ChevronIcon className='ml-auto size-3.5' isOpen={isOpen} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='w-max min-w-(--radix-dropdown-menu-trigger-width)'
      >
        {tabs.map(tab => (
          <TabOverflowMenuItem isIconVisible key={tab.value} tab={tab} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
