import { cva } from 'class-variance-authority';

import { cn } from '../../../lib';

import { PressableClasses } from './press';

const BaseButtonTypography = 'text-sm whitespace-nowrap';

const BaseButtonFocus = cn(
  'focus-visible:ring-2',
  'focus-visible:ring-ring/50',
  'focus-visible:border-transparent dark:focus-visible:border-transparent',
);

const BaseButtonDisabled = cn(
  'disabled:pointer-events-none disabled:opacity-50',
  'aria-disabled:pointer-events-none aria-disabled:opacity-50',
);

/**
 * Defines what every pressable control wears, whatever it renders as and however it is laid out:
 * the focus ring, the disabled treatment, the type its label is set in, and the press nudge it
 * takes when a caller asks for one.
 */
export const baseButtonVariants = cva(
  cn(BaseButtonTypography, BaseButtonFocus, BaseButtonDisabled),
  {
    defaultVariants: {
      isPressable: false,
    },
    variants: {
      isPressable: {
        true: PressableClasses,
      },
    },
  },
);
