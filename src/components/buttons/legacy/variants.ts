import { cva } from 'class-variance-authority';

import { cn } from '../../../lib';

const ButtonLayout = 'inline-flex shrink-0 items-center justify-center gap-2';

const ButtonInvalid = cn(
  'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
  'dark:aria-invalid:ring-destructive/40',
);

const ButtonIconRules =
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

/**
 * Defines the inline padding every size that holds a label reads from `--button-padding-x`, which
 * the size sets and tightens where the button holds an icon.
 *
 * The padding is read from a variable rather than written as `px-*` beside `has-[>svg]:px-*` so
 * that a caller's `px-*` wins whether or not an icon is present. The library tailwind-merge drops
 * this utility for the caller's, after which the icon rule moves a variable nothing reads; a
 * `has-[>svg]:px-*` utility carries a variant the caller's class lacks, so it survives the merge
 * and overrides it.
 */
const ButtonInlinePadding = 'px-(--button-padding-x)';

/**
 * Defines what a control wearing the shape of a button adds to what every pressable control wears:
 * the box it lays its content out in, the fill and border its variant gives it, and the size it
 * holds.
 */
export const buttonVariants = cva(cn('rounded-md', ButtonLayout, ButtonInvalid, ButtonIconRules), {
  defaultVariants: {
    size: 'default',
    variant: 'default',
  },
  variants: {
    size: {
      default: cn(
        'h-9 py-2',
        ButtonInlinePadding,
        '[--button-padding-x:calc(var(--spacing)*4)]',
        'has-[>svg]:[--button-padding-x:calc(var(--spacing)*3)]',
      ),
      icon: 'size-9',
      'icon-lg': 'size-10',
      'icon-sm': 'size-8',
      'icon-xs': "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
      'icon-xs-plus': 'size-7.5',
      lg: cn(
        'h-10 rounded-md',
        ButtonInlinePadding,
        '[--button-padding-x:calc(var(--spacing)*6)]',
        'has-[>svg]:[--button-padding-x:calc(var(--spacing)*4)]',
      ),
      sm: cn(
        'h-8 gap-1.5 rounded-md',
        ButtonInlinePadding,
        '[--button-padding-x:calc(var(--spacing)*3)]',
        'has-[>svg]:[--button-padding-x:calc(var(--spacing)*2.5)]',
      ),
      xs: cn(
        'h-6 gap-1 rounded-md text-xs',
        ButtonInlinePadding,
        '[--button-padding-x:calc(var(--spacing)*2)]',
        'has-[>svg]:[--button-padding-x:calc(var(--spacing)*1.5)]',
        "[&_svg:not([class*='size-'])]:size-3",
      ),
    },
    variant: {
      default: 'bg-primary text-primary-foreground hover:bg-primary/90',
      destructive: cn(
        'bg-destructive text-white',
        'hover:bg-destructive/90 focus-visible:ring-destructive/20',
        'dark:bg-destructive/60 dark:focus-visible:ring-destructive/40',
      ),
      ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
      link: 'text-primary underline-offset-4 hover:underline',
      outline: cn(
        'border border-control-border bg-control-background shadow-xs',
        'hover:bg-control-background-hover hover:text-accent-foreground',
      ),
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    },
  },
});
