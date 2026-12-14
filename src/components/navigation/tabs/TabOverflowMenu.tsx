import type { ComponentProps, FC, SyntheticEvent } from 'react';
import { useState } from 'react';

import type { TabMenuEntry } from './types';

import { cn } from '../../../lib';
import { ChevronIcon } from '../../icons/ChevronIcon';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '../../menus/DropdownMenu';
import { StripItem } from '../../strips/StripItem';
import { StripSelectedSurface } from '../../strips/StripSelectedSurface';
import { StripItemState } from '../../strips/util/item-states';

import { tabClasses } from './classes';
import { findShownTabValues } from './geometry';
import { useTabs } from './hooks/use-tabs';
import { TabLabel } from './TabLabel';
import { TabOverflowMenuItem } from './TabOverflowMenuItem';
import { TabIconPlacements } from './types';

const NoInlineValues: ReadonlySet<string> = new Set();

export interface TabOverflowActive {
  readonly isInside: boolean;
  readonly value: string;
}

export interface TabOverflowMenuProps extends Omit<
  ComponentProps<typeof DropdownMenuTrigger>,
  'children' | 'onKeyDown' | 'onPointerDown'
> {
  readonly active: null | TabOverflowActive;
  readonly label: string;
  readonly tabs: readonly TabMenuEntry[];
}

/**
 * Renders the trailing More menu of tabs that left the row.
 *
 * When the active tab is in More, the trigger is drawn active and shows that tab's name, which is
 * GitHub's behavior, chosen over swapping the active tab inline.
 */
export const TabOverflowMenu: FC<TabOverflowMenuProps> = ({
  active,
  className,
  label,
  tabs,
  ...props
}) => {
  const { hasIndicator, iconPlacement, isActiveOutlined, isCompact, isEqual, isNavigation } =
    useTabs();

  const [isOpen, setIsOpen] = useState(false);
  const [inlineValues, setInlineValues] = useState<ReadonlySet<string>>(NoInlineValues);
  const isActive = active?.isInside ?? false;

  const readInlineValues = (event: SyntheticEvent<HTMLButtonElement>) => {
    const list = event.currentTarget.closest<HTMLElement>('[data-strip-list]');
    setInlineValues(list === null ? NoInlineValues : findShownTabValues(list));
  };
  return (
    <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
      <StripItem
        isSurfaceDrawn={false}
        state={isActive ? StripItemState.Selected : StripItemState.Idle}
      >
        <DropdownMenuTrigger
          {...props}
          className={cn(tabClasses({ isCompact, isEqual }), className)}
          data-slot='tab'
          data-state={isActive ? 'active' : 'inactive'}
          data-strip-overflow
          data-value={active?.value}
          onKeyDown={readInlineValues}
          onPointerDown={readInlineValues}
          {...(isNavigation
            ? {}
            : { 'aria-selected': isActive, role: 'tab', tabIndex: isActive ? 0 : -1 })}
        >
          {hasIndicator ? null : (
            <StripSelectedSurface
              className='pointer-events-none absolute -inset-px -z-1 hidden rounded-[7px] border'
              data-strip-overflow-surface
              isOutlined={isActiveOutlined}
            />
          )}
          <TabLabel className='grid'>
            <span className='[grid-area:1/1]' data-strip-overflow-label='more'>
              {label}
            </span>
            {tabs.map(tab =>
              tab.value === active?.value ? (
                <span
                  className='invisible [grid-area:1/1]'
                  data-strip-overflow-label='active'
                  key={tab.value}
                >
                  {tab.label}
                </span>
              ) : (
                <span aria-hidden className='invisible [grid-area:1/1]' key={tab.value}>
                  {tab.label}
                </span>
              ),
            )}
          </TabLabel>
          <ChevronIcon className='ml-auto size-3' isOpen={isOpen} />
        </DropdownMenuTrigger>
      </StripItem>
      <DropdownMenuContent
        align='end'
        className='w-max min-w-(--radix-dropdown-menu-trigger-width)'
      >
        {tabs.flatMap(tab =>
          inlineValues.has(tab.value)
            ? []
            : [
                <TabOverflowMenuItem
                  isIconVisible={TabIconPlacements[iconPlacement].isRowIconVisible}
                  key={tab.value}
                  tab={tab}
                />,
              ],
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
