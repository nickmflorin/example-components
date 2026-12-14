import type { FC, ReactElement, ReactNode } from 'react';

import { Menu as BaseMenu } from '@base-ui/react/menu';

import type { MenuItemSizing } from './items/types';

import { MenuItemSettingsProvider } from './items/MenuItemSettingsProvider';

export interface MenuRootProps
  extends
    MenuItemSizing,
    Omit<
      BaseMenu.Root.Props,
      | 'children'
      | 'closeParentOnEsc'
      | 'defaultOpen'
      | 'disabled'
      | 'highlightItemOnHover'
      | 'loopFocus'
      | 'modal'
      | 'open'
    > {
  readonly children: ReactNode;
  readonly isDefaultOpen?: boolean;
  readonly isDisabled?: boolean;
  readonly isModal?: boolean;
  readonly isNativeButton?: boolean;
  readonly isOpen?: boolean;
  readonly shouldCloseParentOnEsc?: boolean;
  readonly shouldHighlightItemOnHover?: boolean;
  readonly shouldLoopFocus?: boolean;
  readonly trigger: ReactElement;
}

export const MenuRoot: FC<MenuRootProps> = ({
  children,
  isDefaultOpen,
  isDisabled,
  isModal,
  isNativeButton,
  isOpen,
  itemClassName,
  itemHeight,
  minItemHeight,
  shouldCloseParentOnEsc,
  shouldHighlightItemOnHover,
  shouldLoopFocus,
  trigger,
  ...props
}) => (
  <MenuItemSettingsProvider
    itemClassName={itemClassName}
    itemHeight={itemHeight}
    minItemHeight={minItemHeight}
    selection={null}
  >
    <BaseMenu.Root
      {...props}
      closeParentOnEsc={shouldCloseParentOnEsc}
      defaultOpen={isDefaultOpen}
      disabled={isDisabled}
      highlightItemOnHover={shouldHighlightItemOnHover}
      loopFocus={shouldLoopFocus}
      modal={isModal}
      open={isOpen}
    >
      <BaseMenu.Trigger nativeButton={isNativeButton} render={trigger} />
      {children}
    </BaseMenu.Root>
  </MenuItemSettingsProvider>
);
