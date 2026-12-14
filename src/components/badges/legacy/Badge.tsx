import * as React from 'react';

import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';

import type { VariantProps } from 'class-variance-authority';

import { cn } from '../../../lib';

/**
 * Defines the class names each variant of the shadcn badge takes.
 *
 * @deprecated
 *   Use the {@link Badge} from `example-components/components/badges` instead, which supersedes the shadcn
 *   badge.
 */
const badgeVariants = cva(
  cn(
    'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full',
    'border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap',
    'transition-[color,box-shadow]',
    'outline-offset-[-1px] not-aria-invalid:focused:outline-focus',
    'aria-invalid:outline-solid aria-invalid:outline-2 aria-invalid:outline-destructive',
    '[&>svg]:pointer-events-none [&>svg]:size-3',
  ),
  {
    defaultVariants: {
      variant: 'default',
    },
    variants: {
      variant: {
        /* The brand's status marker: a gold hairline outline with gold
           text, never a fill. Reserved for read-only state (Verified,
           Current plan, This device, a fact's category) so the solid
           `default` gold stays exclusive to things that act. */
        accent: 'border-primary/45 text-primary [a&]:hover:bg-primary/10',
        /* A tally set beside a heading — how many rows the section below it holds. Reads as a
           quiet companion to the title rather than a status of its own. */
        count:
          'rounded-full border-transparent bg-foreground/6 px-2 ' +
          'text-[11px] font-semibold text-muted-foreground',
        default: 'bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        destructive:
          'bg-destructive text-white dark:bg-destructive/60 [a&]:hover:bg-destructive/90',
        ghost: '[a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 [a&]:hover:underline',
        /* An attribute of the thing it sits under — who a goal applies to, when it was added.
           Squarer and softer than the status variants, so a row of them reads as metadata. */
        meta:
          'gap-1.5 rounded-md border-foreground/8 bg-foreground/5 px-2.5 py-1 ' +
          'text-[11.5px] text-muted-foreground',
        outline:
          'border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90',
      },
    },
  },
);

/**
 * Renders the shadcn badge.
 *
 * @deprecated
 *   Use the {@link Badge} from `example-components/components/badges` instead, which supersedes this one.
 */
const Badge = ({
  asChild = false,
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { readonly asChild?: boolean }) => {
  const Comp = asChild ? Slot : 'span';
  return (
    <Comp
      className={cn(badgeVariants({ variant }), className)}
      data-slot='badge'
      data-variant={variant}
      {...props}
    />
  );
};

export { Badge, badgeVariants };
