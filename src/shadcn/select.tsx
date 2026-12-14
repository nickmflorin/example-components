import type { ComponentProps } from 'react';

import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';

import { PopoverSurfaceVariants } from '../components/floating/style';
import { ChevronIcon } from '../components/icons/ChevronIcon';
import { cn } from '../lib';

const Select = ({ ...props }: ComponentProps<typeof SelectPrimitive.Root>) => (
  <SelectPrimitive.Root data-slot='select' {...props} />
);

const SelectGroup = ({ ...props }: ComponentProps<typeof SelectPrimitive.Group>) => (
  <SelectPrimitive.Group data-slot='select-group' {...props} />
);

const SelectValue = ({ ...props }: ComponentProps<typeof SelectPrimitive.Value>) => (
  <SelectPrimitive.Value data-slot='select-value' {...props} />
);

const SelectTrigger = ({
  children,
  className,
  size = 'default',
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger> & {
  readonly size?: 'default' | 'sm';
}) => (
  <SelectPrimitive.Trigger
    className={cn(
      'flex w-fit items-center justify-between gap-2 px-3 py-2 whitespace-nowrap',
      'disabled:cursor-not-allowed disabled:opacity-50',
      'data-[placeholder]:text-muted-foreground',
      '*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex',
      '*:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      "[&_svg:not([class*='text-'])]:text-muted-foreground",
      className,
    )}
    data-size={size}
    data-slot='select-trigger'
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronIcon className='size-4' />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
);

const SelectContent = ({
  align = 'start',
  children,
  className,
  position = 'popper',
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) => {
  const isPopper = position === 'popper';
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        align={align}
        className={cn(
          PopoverSurfaceVariants(),
          'relative max-h-(--radix-select-content-available-height) min-w-[8rem]',
          'origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto',
          {
            'data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1': isPopper,
            'data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1': isPopper,
          },
          className,
        )}
        data-slot='select-content'
        position={position}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn('p-1', {
            'h-[var(--radix-select-trigger-height)] w-full scroll-my-1': isPopper,
            'min-w-[var(--radix-select-trigger-width)]': isPopper,
          })}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
};

const SelectLabel = ({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) => (
  <SelectPrimitive.Label
    className={cn('px-2 py-1.5 text-xs text-muted-foreground', className)}
    data-slot='select-label'
    {...props}
  />
);

const SelectItem = ({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) => (
  <SelectPrimitive.Item
    className={cn(
      'relative flex w-full cursor-default items-center',
      'gap-2 rounded-sm py-1.5 pr-8 pl-2',
      'text-sm outline-hidden select-none',
      'focus:bg-surface-floating-hover focus:text-foreground',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      "[&_svg:not([class*='text-'])]:text-muted-foreground",
      '*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2',
      className,
    )}
    data-slot='select-item'
    {...props}
  >
    <span
      className='absolute right-2 flex size-3.5 items-center justify-center'
      data-slot='select-item-indicator'
    >
      <SelectPrimitive.ItemIndicator>
        <CheckIcon className='size-4' />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
);

const SelectSeparator = ({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Separator>) => (
  <SelectPrimitive.Separator
    className={cn('pointer-events-none -mx-1 my-1 h-px bg-border', className)}
    data-slot='select-separator'
    {...props}
  />
);

const SelectScrollUpButton = ({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollUpButton>) => (
  <SelectPrimitive.ScrollUpButton
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    data-slot='select-scroll-up-button'
    {...props}
  >
    <ChevronUpIcon className='size-4' />
  </SelectPrimitive.ScrollUpButton>
);

const SelectScrollDownButton = ({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollDownButton>) => (
  <SelectPrimitive.ScrollDownButton
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    data-slot='select-scroll-down-button'
    {...props}
  >
    <ChevronDownIcon className='size-4' />
  </SelectPrimitive.ScrollDownButton>
);

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
