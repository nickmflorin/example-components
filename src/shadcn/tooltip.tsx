'use client';

import type { ComponentProps } from 'react';

import { Tooltip as TooltipPrimitive } from 'radix-ui';

import { TooltipArrowClasses, TooltipSurfaceClasses } from '../components/floating/style/tooltip';
import { cn } from '../lib';

const TooltipProvider = ({
  delayDuration,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) => (
  <TooltipPrimitive.Provider
    data-slot='tooltip-provider'
    delayDuration={delayDuration}
    {...props}
  />
);

const Tooltip = ({ ...props }: ComponentProps<typeof TooltipPrimitive.Root>) => (
  <TooltipPrimitive.Root data-slot='tooltip' {...props} />
);

const TooltipTrigger = ({ ...props }: ComponentProps<typeof TooltipPrimitive.Trigger>) => (
  <TooltipPrimitive.Trigger data-slot='tooltip-trigger' {...props} />
);

const TooltipContent = ({
  children,
  className,
  sideOffset = 0,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      className={cn(
        TooltipSurfaceClasses,
        'origin-(--radix-tooltip-content-transform-origin)',
        className,
      )}
      data-slot='tooltip-content'
      sideOffset={sideOffset}
      {...props}
    >
      {children}
      <TooltipPrimitive.Arrow className={TooltipArrowClasses} />
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>
);

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
