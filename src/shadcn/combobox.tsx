'use client';

import type { ComponentPropsWithRef } from 'react';
import { useRef } from 'react';

import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronDownIcon, XIcon } from 'lucide-react';

import { Button } from '@/components/buttons/legacy/Button';
import { PopoverSurfaceVariants } from '@/components/floating/style';
import { InputGroup } from '@/components/input/group/InputGroup';
import { InputGroupInput } from '@/components/input/group/InputGroupInput';
import { cn } from '@/lib';
import { InputGroupAddon, InputGroupButton } from '@/shadcn/input-group';
import { inputSurfaceClasses, InputSurfaceFocus } from '@/style/input-surface';

const Combobox = ComboboxPrimitive.Root;

const ComboboxValue = ({ ...props }: ComboboxPrimitive.Value.Props) => (
  <ComboboxPrimitive.Value data-slot='combobox-value' {...props} />
);

const ComboboxTrigger = ({ children, className, ...props }: ComboboxPrimitive.Trigger.Props) => (
  <ComboboxPrimitive.Trigger
    className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
    data-slot='combobox-trigger'
    {...props}
  >
    {children}
    <ChevronDownIcon
      className='pointer-events-none size-4 text-muted-foreground'
      data-slot='combobox-trigger-icon'
    />
  </ComboboxPrimitive.Trigger>
);

const ComboboxClear = ({ className, ...props }: ComboboxPrimitive.Clear.Props) => (
  <ComboboxPrimitive.Clear
    className={cn(className)}
    data-slot='combobox-clear'
    render={<InputGroupButton size='icon-xs' variant='ghost' />}
    {...props}
  >
    <XIcon className='pointer-events-none' />
  </ComboboxPrimitive.Clear>
);

const ComboboxInput = ({
  children,
  className,
  disabled = false,
  showClear = false,
  showTrigger = true,
  ...props
}: ComboboxPrimitive.Input.Props & {
  readonly showClear?: boolean;
  readonly showTrigger?: boolean;
}) => (
  <InputGroup className={cn('w-auto', className)}>
    <ComboboxPrimitive.Input render={<InputGroupInput disabled={disabled} />} {...props} />
    <InputGroupAddon align='inline-end'>
      {showTrigger ? (
        <InputGroupButton
          asChild
          className={cn(
            'group-has-data-[slot=combobox-clear]/input-group:hidden',
            'data-pressed:bg-transparent',
          )}
          data-slot='input-group-button'
          disabled={disabled}
          size='icon-xs'
          variant='ghost'
        >
          <ComboboxTrigger />
        </InputGroupButton>
      ) : null}
      {showClear ? <ComboboxClear disabled={disabled} /> : null}
    </InputGroupAddon>
    {children}
  </InputGroup>
);

const ComboboxContent = ({
  align = 'start',
  alignOffset = 0,
  anchor,
  className,
  side = 'bottom',
  sideOffset = 6,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'anchor' | 'side' | 'sideOffset'
  >) => (
  <ComboboxPrimitive.Portal>
    <ComboboxPrimitive.Positioner
      align={align}
      alignOffset={alignOffset}
      anchor={anchor}
      className='isolate z-50'
      side={side}
      sideOffset={sideOffset}
    >
      <ComboboxPrimitive.Popup
        className={cn(
          PopoverSurfaceVariants({ frame: 'ring', motion: 'baseUi' }),
          'group/combobox-content relative max-h-96 w-(--anchor-width)',
          'max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))]',
          'origin-(--transform-origin) overflow-hidden duration-100',
          'data-[chips=true]:min-w-(--anchor-width)',
          '*:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0',
          '*:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30',
          '*:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none',
          className,
        )}
        data-chips={!!anchor}
        data-slot='combobox-content'
        {...props}
      />
    </ComboboxPrimitive.Positioner>
  </ComboboxPrimitive.Portal>
);

const ComboboxList = ({ className, ...props }: ComboboxPrimitive.List.Props) => (
  <ComboboxPrimitive.List
    className={cn(
      'max-h-[min(calc(--spacing(96)---spacing(9)),calc(var(--available-height)---spacing(9)))]',
      'scroll-py-1 overflow-y-auto p-1',
      'data-empty:p-0',
      className,
    )}
    data-slot='combobox-list'
    {...props}
  />
);

const ComboboxItem = ({ children, className, ...props }: ComboboxPrimitive.Item.Props) => (
  <ComboboxPrimitive.Item
    className={cn(
      'relative flex w-full cursor-default items-center',
      'gap-2 rounded-sm py-1.5 pr-8 pl-2',
      'text-sm outline-hidden select-none',
      'data-highlighted:bg-surface-floating-hover data-highlighted:text-foreground',
      'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    data-slot='combobox-item'
    {...props}
  >
    {children}
    <ComboboxPrimitive.ItemIndicator
      data-slot='combobox-item-indicator'
      render={
        <span
          className={cn(
            'pointer-events-none absolute right-2 flex items-center justify-center',
            'size-4',
          )}
        />
      }
    >
      <CheckIcon className='pointer-events-none size-4 pointer-coarse:size-5' />
    </ComboboxPrimitive.ItemIndicator>
  </ComboboxPrimitive.Item>
);

const ComboboxGroup = ({ className, ...props }: ComboboxPrimitive.Group.Props) => (
  <ComboboxPrimitive.Group className={cn(className)} data-slot='combobox-group' {...props} />
);

const ComboboxLabel = ({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) => (
  <ComboboxPrimitive.GroupLabel
    className={cn(
      'px-2 py-1.5 text-xs text-muted-foreground',
      'pointer-coarse:px-3 pointer-coarse:py-2 pointer-coarse:text-sm',
      className,
    )}
    data-slot='combobox-label'
    {...props}
  />
);

const ComboboxCollection = ({ ...props }: ComboboxPrimitive.Collection.Props) => (
  <ComboboxPrimitive.Collection data-slot='combobox-collection' {...props} />
);

const ComboboxEmpty = ({ className, ...props }: ComboboxPrimitive.Empty.Props) => (
  <ComboboxPrimitive.Empty
    className={cn(
      'hidden w-full justify-center py-2',
      'text-center text-sm text-muted-foreground',
      'group-data-empty/combobox-content:flex',
      className,
    )}
    data-slot='combobox-empty'
    {...props}
  />
);

const ComboboxSeparator = ({ className, ...props }: ComboboxPrimitive.Separator.Props) => (
  <ComboboxPrimitive.Separator
    className={cn('-mx-1 my-1 h-px bg-border', className)}
    data-slot='combobox-separator'
    {...props}
  />
);

const ComboboxChips = ({
  className,
  ...props
}: ComboboxPrimitive.Chips.Props & ComponentPropsWithRef<typeof ComboboxPrimitive.Chips>) => (
  <ComboboxPrimitive.Chips
    className={cn(
      inputSurfaceClasses({ focus: InputSurfaceFocus.Within, height: 'content' }),
      'flex flex-wrap items-center gap-1.5 bg-clip-padding px-2.5 py-1.5',
      'has-data-[slot=combobox-chip]:px-1.5',
      className,
    )}
    data-slot='combobox-chips'
    {...props}
  />
);

const ComboboxChip = ({
  children,
  className,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  readonly showRemove?: boolean;
}) => (
  <ComboboxPrimitive.Chip
    className={cn(
      'flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 rounded-sm px-1.5',
      'bg-muted text-xs font-medium whitespace-nowrap text-foreground',
      'has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50',
      'has-data-[slot=combobox-chip-remove]:pr-0',
      className,
    )}
    data-slot='combobox-chip'
    {...props}
  >
    {children}
    {showRemove ? (
      <ComboboxPrimitive.ChipRemove
        className='-ml-1 opacity-50 hover:opacity-100'
        data-slot='combobox-chip-remove'
        render={<Button size='icon-xs' variant='ghost' />}
      >
        <XIcon className='pointer-events-none' />
      </ComboboxPrimitive.ChipRemove>
    ) : null}
  </ComboboxPrimitive.Chip>
);

const ComboboxChipsInput = ({
  children: _children,
  className,
  ...props
}: ComboboxPrimitive.Input.Props) => (
  <ComboboxPrimitive.Input
    className={cn('min-w-16 flex-1 outline-none', className)}
    data-slot='combobox-chip-input'
    {...props}
  />
);

const useComboboxAnchor = () => useRef<HTMLDivElement | null>(null);

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
