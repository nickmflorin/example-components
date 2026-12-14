import { cva } from 'class-variance-authority';

import { cn } from '../../../lib';

/**
 * Defines the surface the popover, the select, the dropdown menu and the combobox are all drawn on.
 */
export const PopoverSurfaceVariants = cva(
  cn(
    'z-50 raised-surface-controls rounded-md bg-surface-floating text-surface-floating-foreground',
    'data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2',
    'data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
  ),
  {
    defaultVariants: { frame: 'border', motion: 'radix', padding: 'none', shadow: 'md' },
    variants: {
      frame: {
        border: 'border',
        none: '',
        ring: 'ring-1 ring-foreground/10',
      },
      motion: {
        baseUi: cn(
          'data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95',
          'data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
        ),
        radix: cn(
          'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          'data-[state=closed]:zoom-out-95',
        ),
      },
      padding: {
        menu: 'p-2',
        none: '',
        panel: 'p-4',
      },
      shadow: {
        lg: 'shadow-lg',
        md: 'shadow-md',
      },
    },
  },
);
