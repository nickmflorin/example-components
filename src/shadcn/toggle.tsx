'use client';

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { cva } from 'class-variance-authority';

import type { VariantProps } from 'class-variance-authority';

import { cn } from '@/lib';

const toggleVariants = cva(
  cn(
    'group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium',
    'whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground',
    'outline-offset-[-1px] not-aria-invalid:focused:outline-focus',
    'disabled:pointer-events-none disabled:opacity-50',
    'aria-invalid:outline-solid aria-invalid:outline-2 aria-invalid:outline-destructive',
    'aria-pressed:bg-muted data-[state=on]:bg-muted',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ),
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        default:
          'h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        lg: 'h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        sm: [
          'h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem]',
          'has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
          "[&_svg:not([class*='size-'])]:size-3.5",
        ],
      },
      variant: {
        default: 'bg-transparent',
        outline: 'border border-input bg-transparent hover:bg-muted',
      },
    },
  },
);

const Toggle = ({
  className,
  size = 'default',
  variant = 'default',
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) => (
  <TogglePrimitive
    className={cn(toggleVariants({ className, size, variant }))}
    data-slot='toggle'
    {...props}
  />
);

export { Toggle, toggleVariants };
