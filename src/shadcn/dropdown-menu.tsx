import type { ComponentProps } from 'react';

import { CheckIcon, ChevronRightIcon } from 'lucide-react';
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';

import { PressableClasses } from '../components/buttons/style';
import { PopoverSurfaceVariants } from '../components/floating/style';
import { cn } from '../lib';
import { MenuItemClasses, MenuItemHighlight, MenuItemHighlightClasses } from '../style/menu-item';

/**
 * Renders a dropdown menu that leaves the page beneath it live.
 *
 * No dropdown in this product is a dialog, since each one is a navigation or filter control over a
 * page that stays readable and clickable while the menu is open. A caller therefore opts a page
 * into being inert rather than out of it.
 */
const DropdownMenu = ({
  modal = false,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Root>) => (
  <DropdownMenuPrimitive.Root data-slot='dropdown-menu' modal={modal} {...props} />
);

const DropdownMenuPortal = ({ ...props }: ComponentProps<typeof DropdownMenuPrimitive.Portal>) => (
  <DropdownMenuPrimitive.Portal data-slot='dropdown-menu-portal' {...props} />
);

const DropdownMenuTrigger = ({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Trigger>) => (
  <DropdownMenuPrimitive.Trigger
    className={cn(
      PressableClasses,
      'aria-expanded:translate-y-[0.5px] aria-expanded:scale-[0.995]',
      className,
    )}
    data-slot='dropdown-menu-trigger'
    {...props}
  />
);

const DropdownMenuContent = ({
  className,
  sideOffset = 4,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content>) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      className={cn(
        PopoverSurfaceVariants({ padding: 'menu' }),
        'max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem]',
        'origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto',
        className,
      )}
      data-slot='dropdown-menu-content'
      sideOffset={sideOffset}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
);

const DropdownMenuGroup = ({ ...props }: ComponentProps<typeof DropdownMenuPrimitive.Group>) => (
  <DropdownMenuPrimitive.Group data-slot='dropdown-menu-group' {...props} />
);

const DropdownMenuItem = ({
  className,
  isInset,
  variant = 'default',
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  readonly isInset?: boolean;
  readonly variant?: 'default' | 'destructive';
}) => (
  <DropdownMenuPrimitive.Item
    className={cn(MenuItemClasses, MenuItemHighlightClasses[MenuItemHighlight.Focus], className)}
    data-inset={isInset}
    data-slot='dropdown-menu-item'
    data-variant={variant}
    {...props}
  />
);

const DropdownMenuCheckboxItem = ({
  checked,
  children,
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) => (
  <DropdownMenuPrimitive.CheckboxItem
    checked={checked}
    className={cn(
      'relative flex cursor-default items-center',
      'gap-2 rounded-sm py-1.5 pr-2 pl-8',
      'text-sm outline-hidden select-none focus-visible:ring-0',
      'focus:bg-surface-floating-hover focus:text-foreground',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    data-slot='dropdown-menu-checkbox-item'
    {...props}
  >
    <span className='pointer-events-none absolute left-2 flex size-3.5 items-center justify-center'>
      <DropdownMenuPrimitive.ItemIndicator>
        <CheckIcon className='size-4' />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
);

const DropdownMenuRadioGroup = ({
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) => (
  <DropdownMenuPrimitive.RadioGroup data-slot='dropdown-menu-radio-group' {...props} />
);

const DropdownMenuRadioItem = ({
  children,
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) => (
  <DropdownMenuPrimitive.RadioItem
    className={cn(
      'relative flex cursor-default items-center',
      'gap-3 rounded-sm py-1.5 pr-8 pl-2',
      'text-sm outline-hidden select-none font-medium',
      'focus:bg-surface-floating-hover focus:text-foreground',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    data-slot='dropdown-menu-radio-item'
    {...props}
  >
    {children}
    <span className='pointer-events-none absolute right-2 grid size-3.5 place-items-center'>
      <DropdownMenuPrimitive.ItemIndicator>
        <CheckIcon className='size-4' />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
  </DropdownMenuPrimitive.RadioItem>
);

const DropdownMenuLabel = ({
  className,
  isInset,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  readonly isInset?: boolean;
}) => (
  <DropdownMenuPrimitive.Label
    className={cn('px-2 py-1.5 text-sm font-medium data-[inset]:pl-8', className)}
    data-inset={isInset}
    data-slot='dropdown-menu-label'
    {...props}
  />
);

const DropdownMenuSeparator = ({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Separator>) => (
  <DropdownMenuPrimitive.Separator
    className={cn('-mx-1 my-1 h-px bg-border', className)}
    data-slot='dropdown-menu-separator'
    {...props}
  />
);

const DropdownMenuShortcut = ({ className, ...props }: ComponentProps<'span'>) => (
  <span
    className={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)}
    data-slot='dropdown-menu-shortcut'
    {...props}
  />
);

const DropdownMenuSub = ({ ...props }: ComponentProps<typeof DropdownMenuPrimitive.Sub>) => (
  <DropdownMenuPrimitive.Sub data-slot='dropdown-menu-sub' {...props} />
);

const DropdownMenuSubTrigger = ({
  children,
  className,
  isInset,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  readonly isInset?: boolean;
}) => (
  <DropdownMenuPrimitive.SubTrigger
    className={cn(
      'flex cursor-default items-center',
      'gap-2 rounded-sm px-2 py-1.5',
      'text-sm outline-hidden select-none focus-visible:ring-0',
      'focus:bg-surface-floating-hover focus:text-foreground',
      'data-[inset]:pl-8',
      'data-[state=open]:bg-surface-floating-hover data-[state=open]:text-foreground',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      "[&_svg:not([class*='text-'])]:text-muted-foreground",
      className,
    )}
    data-inset={isInset}
    data-slot='dropdown-menu-sub-trigger'
    {...props}
  >
    {children}
    <ChevronRightIcon className='ml-auto size-4' />
  </DropdownMenuPrimitive.SubTrigger>
);

const DropdownMenuSubContent = ({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.SubContent>) => (
  <DropdownMenuPrimitive.SubContent
    className={cn(
      PopoverSurfaceVariants({ padding: 'menu', shadow: 'lg' }),
      'min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden',
      className,
    )}
    data-slot='dropdown-menu-sub-content'
    {...props}
  />
);

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};
