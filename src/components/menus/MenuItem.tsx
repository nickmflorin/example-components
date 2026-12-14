import type { FC } from 'react';

import { Menu as BaseMenu } from '@base-ui/react/menu';

import type { MenuItemFrameProps } from './items/MenuItemFrame';
import type { MenuItemContentForm } from './items/types';

import { MenuItemFrame } from './items/MenuItemFrame';

export type MenuItemProps = MenuItemContentForm &
  Omit<
    BaseMenu.Item.Props,
    | 'children'
    | 'className'
    | 'closeOnClick'
    | 'disabled'
    | 'label'
    | 'nativeButton'
    | 'render'
    | 'title'
  > &
  Pick<MenuItemFrameProps, 'className' | 'height' | 'minHeight'> & {
    readonly isDisabled?: boolean;
    readonly isNativeButton?: boolean;
    readonly label?: string;
    readonly shouldCloseOnClick?: boolean;
  };

export const MenuItem: FC<MenuItemProps> = ({
  children,
  className,
  description,
  height,
  icon,
  isDisabled,
  isNativeButton,
  label,
  minHeight,
  shouldCloseOnClick,
  title,
  trailing,
  ...props
}) => (
  <BaseMenu.Item
    {...props}
    closeOnClick={shouldCloseOnClick}
    disabled={isDisabled}
    label={label ?? (typeof title === 'string' ? title : undefined)}
    nativeButton={isNativeButton}
    render={
      children === undefined ? (
        <MenuItemFrame
          className={className}
          description={description}
          height={height}
          icon={icon}
          minHeight={minHeight}
          title={title}
          trailing={trailing}
        />
      ) : (
        <MenuItemFrame className={className} height={height} minHeight={minHeight}>
          {children}
        </MenuItemFrame>
      )
    }
  />
);
