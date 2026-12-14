import type { ReactElement, ReactNode } from 'react';

import type { SidebarItemDefinitions, SidebarSelectHandler } from './types';
import type { FontSize } from '../../../appearance/enums';

import { cn } from '../../../lib';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../../../shadcn/sheet';

import { SidebarArrangement, SidebarCloseReason } from './context';
import { useSidebarState } from './hooks';
import { SidebarProvider } from './providers';
import { SidebarContent } from './SidebarContent';
import { SidebarItemList } from './SidebarItemList';

interface SidebarDrawerOwnProps<V extends string> {
  /**
   * The name of the landmark the items sit in, for a document carrying more than one rail.
   */
  readonly 'aria-label'?: string;
  readonly className?: string;
  readonly defaultValue?: V;
  /**
   * Whether the drawer is site navigation rather than a set of controls over one view.
   *
   * @default true
   */
  readonly isNavigation?: boolean;
  readonly itemClassName?: string;
  readonly labelFontSize?: `${FontSize}`;
  /**
   * The action the drawer places on its head row, beside the close control, for the way out of the
   * section the drawer belongs to.
   *
   * The action sits above the list rather than in it because it leaves the section entirely: a
   * control placed in the list's own order would read as one more place in the list, and the reader
   * would find it after the sections it is not one of.
   */
  readonly leading?: ReactNode;
  /**
   * The name of the drawer for assistive technology.
   *
   * The name is not drawn. A sheet holding a rail is identified by the destinations in it and by
   * the control that opened it, so a heading repeating the section's name spends the top of a phone
   * viewport restating what the reader just pressed.
   */
  readonly title: ReactNode;
  readonly value?: V;
}

type SidebarDrawerContent<V extends string> =
  | { readonly children: ReactNode; readonly items?: never; readonly onValueChange?: never }
  | {
      readonly children?: never;
      readonly items: SidebarItemDefinitions<V>;
      readonly onValueChange?: SidebarSelectHandler<V>;
    };

export type SidebarDrawerProps<V extends string = string> = SidebarDrawerContent<V> &
  SidebarDrawerOwnProps<V>;

/**
 * Returns whether a drawer closed for the given reason slides out or simply goes.
 *
 * A pick drops the slide because the two overlap: the exit runs 300ms and a navigation commits
 * inside that, so the rail re-renders and the active item jumps on a sheet that is already leaving.
 * Dropping it unmounts the sheet before the route commits.
 */
const drawerPlaysExit = (reason: null | SidebarCloseReason): boolean => {
  switch (reason) {
    case null:
    case SidebarCloseReason.Dismissed:
      return true;
    case SidebarCloseReason.Navigated:
      return false;
  }
};

export const SidebarDrawer = <V extends string>({
  'aria-label': ariaLabel,
  children,
  className,
  defaultValue,
  isNavigation = true,
  itemClassName,
  items,
  labelFontSize,
  leading,
  onValueChange,
  title,
  value,
}: SidebarDrawerProps<V>): ReactElement => {
  const { close, closeForNavigation, closeReason, isOpen } = useSidebarState();
  const Element = isNavigation ? 'nav' : 'div';
  return (
    <Sheet onOpenChange={close} open={isOpen}>
      <SheetContent
        className={cn(
          'flex w-[300px] max-w-[85vw] flex-col gap-2 bg-surface-raised p-2',
          className,
        )}
        data-slot='sidebar-drawer'
        isAnimated={drawerPlaysExit(closeReason)}
        side='left'
      >
        <SheetHeader className='min-h-8 shrink-0 flex-row items-center p-0 pr-10'>
          <SheetTitle className='sr-only'>{title}</SheetTitle>
          {leading}
        </SheetHeader>
        <SidebarProvider
          defaultValue={defaultValue}
          isNavigation={isNavigation}
          itemClassName={itemClassName}
          items={items}
          labelFontSize={labelFontSize}
          onSelect={closeForNavigation}
          type={SidebarArrangement.Drawer}
          value={value}
        >
          <Element aria-label={ariaLabel} className='flex min-h-0 flex-1 flex-col'>
            {items === undefined ? (
              children
            ) : (
              <SidebarContent>
                <SidebarItemList items={items} onValueChange={onValueChange} />
              </SidebarContent>
            )}
          </Element>
        </SidebarProvider>
      </SheetContent>
    </Sheet>
  );
};
