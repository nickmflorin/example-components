import type { ComponentProps, FC, ReactElement } from 'react';
import { cloneElement, use } from 'react';

import { useRender } from '@base-ui/react/use-render';
import { pruneObject } from '@example/lib/primitives';

import type { ItemHeight, MenuItemContentForm } from './types';

import { cn } from '../../../lib/class-names';

import { MenuItemSettingsContext } from './context';
import { MenuItemContent } from './MenuItemContent';
import { MenuItemMark } from './MenuItemMark';
import { MenuItemPart, slotMenuItemPart } from './part-marker';

export type MenuItemFrameProps = MenuItemContentForm &
  Omit<ComponentProps<'div'>, 'children' | 'title'> & {
    /**
     * The row's height in pixels, or {@link ItemHeight.Auto} for a row that follows its content.
     *
     * @default The settings layer's `itemHeight`.
     */
    readonly height?: `${ItemHeight}` | number;
    readonly isSelected?: boolean;
    /**
     * The least height of the row in pixels.
     *
     * @default The settings layer's `minItemHeight`.
     */
    readonly minHeight?: number;
    readonly render?: ReactElement;
  };

export const MenuItemFrame: FC<MenuItemFrameProps> = ({
  children,
  description,
  height,
  icon,
  isSelected = false,
  minHeight,
  render,
  title,
  trailing,
  ...props
}) => {
  const settings = use(MenuItemSettingsContext);
  const rowHeight = height ?? settings.itemHeight;
  const rowChildren = (
    <>
      {children === undefined ? (
        <MenuItemContent description={description} icon={icon} title={title} trailing={trailing} />
      ) : (
        slotMenuItemPart(children, MenuItemPart.Content, MenuItemContent)
      )}
      {settings.selection === null ? null : (
        <MenuItemMark isSelected={isSelected} settings={settings.selection} />
      )}
    </>
  );
  return useRender({
    defaultTagName: 'div',
    props: {
      ...props,
      children: rowChildren,
      className: cn(
        'relative grid w-full cursor-default grid-cols-[minmax(0,1fr)] auto-cols-auto',
        'items-center gap-2 rounded-md px-2 py-2',
        'text-xs-plus font-medium outline-hidden select-none',
        'data-highlighted:bg-surface-floating-hover',
        {
          'bg-primary/10 data-highlighted:bg-primary/15':
            isSelected && settings.selection?.isSelectedTinted === true,
        },
        'data-disabled:pointer-events-none data-disabled:opacity-50',
        settings.itemClassName,
        props.className,
      ),
      'data-slot': 'menu-item',
      style: {
        ...props.style,
        ...pruneObject({
          height: typeof rowHeight === 'number' ? rowHeight : undefined,
          minHeight: minHeight ?? settings.minItemHeight,
        }),
      },
    },
    render: render === undefined ? render : cloneElement(render, undefined, rowChildren),
  });
};
