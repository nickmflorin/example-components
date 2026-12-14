import type { ComponentProps, FC } from 'react';

import { Popover as PopoverPrimitive } from 'radix-ui';

import { PopoverSurfaceVariants } from '../components/floating/style';
import { cn } from '../lib';

const Popover: FC<ComponentProps<typeof PopoverPrimitive.Root>> = props => (
  <PopoverPrimitive.Root {...props} data-slot='popover' />
);

const PopoverTrigger: FC<ComponentProps<typeof PopoverPrimitive.Trigger>> = props => (
  <PopoverPrimitive.Trigger {...props} data-slot='popover-trigger' />
);

const PopoverAnchor: FC<ComponentProps<typeof PopoverPrimitive.Anchor>> = props => (
  <PopoverPrimitive.Anchor {...props} data-slot='popover-anchor' />
);

const PopoverContent: FC<ComponentProps<typeof PopoverPrimitive.Content>> = ({
  align = 'center',
  className,
  sideOffset = 4,
  ...props
}) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      {...props}
      align={align}
      className={cn(
        PopoverSurfaceVariants({ padding: 'panel' }),
        'w-72 origin-(--radix-popover-content-transform-origin) outline-hidden',
        className,
      )}
      data-slot='popover-content'
      sideOffset={sideOffset}
    />
  </PopoverPrimitive.Portal>
);

export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger };
