import { PressableClasses } from '../components/buttons/style/press';
import { cn } from '../lib';

export const MenuItemClasses = cn(
  'relative flex cursor-default items-center',
  PressableClasses,
  'gap-2 rounded-sm px-2 py-2',
  'text-sm font-medium outline-hidden select-none focus-visible:ring-0',
  'data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8',
  'data-[variant=destructive]:text-destructive',
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  "[&_svg:not([class*='text-'])]:text-muted-foreground",
  'data-[variant=destructive]:*:[svg]:text-destructive!',
);

/**
 * Defines the interaction a menu item's highlight follows.
 */
export enum MenuItemHighlight {
  Focus = 'focus',
  Hover = 'hover',
}

export const MenuItemHighlightClasses = {
  [MenuItemHighlight.Focus]: cn(
    'focus:bg-surface-floating-hover focus:text-foreground',
    'data-[variant=destructive]:focus:bg-destructive/10',
    'data-[variant=destructive]:focus:text-destructive',
    'dark:data-[variant=destructive]:focus:bg-destructive/20',
  ),
  [MenuItemHighlight.Hover]: cn(
    'hover:bg-surface-floating-hover hover:text-foreground',
    'focus-visible:bg-surface-floating-hover focus-visible:text-foreground',
    'data-[variant=destructive]:hover:bg-destructive/10',
    'data-[variant=destructive]:hover:text-destructive',
    'data-[variant=destructive]:focus-visible:bg-destructive/10',
    'data-[variant=destructive]:focus-visible:text-destructive',
    'dark:data-[variant=destructive]:hover:bg-destructive/20',
    'dark:data-[variant=destructive]:focus-visible:bg-destructive/20',
  ),
} as const satisfies Record<MenuItemHighlight, string>;
