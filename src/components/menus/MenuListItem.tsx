import type { ComponentProps, FC } from 'react';

import type { MenuItemContentForm } from './items/types';

import { cn } from '../../lib';

import { useMenu } from './hooks/use-menu';
import { MenuItemFrame } from './items/MenuItemFrame';

export type MenuListItemProps = MenuItemContentForm &
  Omit<ComponentProps<'button'>, 'children' | 'title' | 'value'> & {
    /**
     * The selection this row stands for. The literal `null` is a legitimate value rather than an
     * absent one: it is how a row offering "no selection" is written.
     */
    readonly value: null | string;
  };

export const MenuListItem: FC<MenuListItemProps> = ({
  children,
  className,
  description,
  icon,
  title,
  trailing,
  value,
  ...props
}) => {
  const menu = useMenu();
  const isSelected = menu.value === value;
  return (
    <MenuItemFrame
      className={cn(
        'text-left transition-colors hover:bg-surface-floating-hover',
        'focus-visible:bg-surface-floating-hover focus-visible:outline-none',
        { 'bg-primary/10 text-foreground hover:bg-primary/15': isSelected },
        className,
      )}
      isSelected={isSelected}
      render={
        <button
          {...props}
          aria-selected={isSelected}
          data-slot='menu-list-item'
          onClick={event => {
            props.onClick?.(event);
            menu.select(value);
          }}
          role='option'
          type='button'
        />
      }
      {...(children === undefined ? { description, icon, title, trailing } : { children })}
    />
  );
};
