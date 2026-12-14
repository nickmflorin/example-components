import type { ComponentProps } from 'react';

import { cva } from 'class-variance-authority';

import type { VariantProps } from 'class-variance-authority';

import { Button } from '@/components/buttons/legacy/Button';

import { cn } from '../lib';

import { Input } from './input';
import { Textarea } from './textarea';

const InputGroupOutlineClasses = cn(
  'not-has-[:focus-visible,[aria-invalid=true]]:hover:outline-primary/40',
  'has-[[data-slot=input-group-control]:focus-visible]:outline-[1.5px]',
  'has-[[data-slot=input-group-control]:focus-visible]:outline-offset-[-1.5px]',
  'has-[[data-slot=input-group-control]:focus-visible:not([aria-invalid=true])]:outline-primary',
  'has-[[data-slot][aria-invalid=true]]:outline-[1.5px]',
  'has-[[data-slot][aria-invalid=true]]:outline-offset-[-1.5px]',
  'has-[[data-slot][aria-invalid=true]]:outline-destructive',
);

const InputGroup = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'group/input-group relative flex w-full items-center rounded-md',
      'shadow-xs transition-[color,box-shadow,outline-color]',
      'outline-solid outline-1 outline-offset-[-1px] outline-input-border',
      'min-w-0 has-[>textarea]:h-auto',

      'has-[>[data-align=inline-start]]:[&>input]:pl-2',
      'has-[>[data-align=inline-end]]:[&>input]:pr-2',
      'has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col',
      'has-[>[data-align=block-start]]:[&>input]:pb-3',
      'has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col',
      'has-[>[data-align=block-end]]:[&>input]:pt-3',

      InputGroupOutlineClasses,

      className,
    )}
    data-slot='input-group'
    role='group'
    {...props}
  />
);

const inputGroupAddonVariants = cva(
  cn(
    'flex h-auto cursor-text items-center justify-center',
    'gap-2 py-1.5',
    'text-sm font-medium text-muted-foreground select-none',
    'group-data-[disabled=true]/input-group:opacity-50',
    "[&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  ),
  {
    defaultVariants: {
      align: 'inline-start',
    },
    variants: {
      align: {
        'block-end': cn(
          'order-last w-full justify-start px-3 pb-3',
          'group-has-[>input]/input-group:pb-2.5 [.border-t]:pt-3',
        ),
        'block-start': cn(
          'order-first w-full justify-start px-3 pt-3',
          'group-has-[>input]/input-group:pt-2.5 [.border-b]:pb-3',
        ),
        'inline-end': 'order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]',
        'inline-start': 'order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]',
      },
    },
  },
);

const InputGroupAddon = ({
  align = 'inline-start',
  className,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof inputGroupAddonVariants>) => (
  <div
    className={cn(inputGroupAddonVariants({ align }), className)}
    data-align={align}
    data-slot='input-group-addon'
    onClick={e => {
      if ((e.target as HTMLElement).closest('button')) {
        return;
      }
      e.currentTarget.parentElement?.querySelector('input')?.focus();
    }}
    role='group'
    {...props}
  />
);

const inputGroupButtonVariants = cva('flex items-center gap-2 text-sm shadow-none', {
  defaultVariants: {
    size: 'xs',
  },
  variants: {
    size: {
      'icon-sm': 'size-8 p-0',
      'icon-xs': 'size-6 rounded-[calc(var(--radius)-5px)] p-0',
      sm: 'h-8 gap-1.5 rounded-md px-2.5',
      xs: cn(
        'h-6 gap-1 rounded-[calc(var(--radius)-5px)] px-2',
        "[&>svg:not([class*='size-'])]:size-3.5",
      ),
    },
  },
});

const InputGroupButton = ({
  className,
  size = 'xs',
  type = 'button',
  variant = 'ghost',
  ...props
}: Omit<ComponentProps<typeof Button>, 'size'> & VariantProps<typeof inputGroupButtonVariants>) => (
  <Button
    className={cn(inputGroupButtonVariants({ size }), className)}
    data-size={size}
    type={type}
    variant={variant}
    {...props}
  />
);

const InputGroupText = ({ className, ...props }: ComponentProps<'span'>) => (
  <span
    className={cn(
      'flex items-center gap-2',
      'text-sm text-muted-foreground',
      "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const InputGroupInput = ({ className, ...props }: ComponentProps<typeof Input>) => (
  <Input
    className={cn(
      'flex-1 rounded-none border-0 bg-transparent shadow-none',
      'outline-none!',
      'dark:bg-transparent',
      className,
    )}
    data-slot='input-group-control'
    {...props}
  />
);

const InputGroupTextarea = ({ className, ...props }: ComponentProps<'textarea'>) => (
  <Textarea
    className={cn(
      'flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none',
      'outline-none!',
      'dark:bg-transparent',
      className,
    )}
    data-slot='input-group-control'
    {...props}
  />
);

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
};
