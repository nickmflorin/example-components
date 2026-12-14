import type { ComponentProps, FC } from 'react';

import { ChevronDown } from 'lucide-react';

import { cn } from '../../lib';

export interface ChevronIconProps extends ComponentProps<typeof ChevronDown> {
  /**
   * Whether the chevron points up rather than down.
   *
   * Left unset, the chevron turns with the nearest ancestor whose `data-state` reads `open`, which
   * is what a menu trigger writes onto the element it renders. A trigger's chevron therefore needs
   * no state of its own, and no caller has to control the menu to turn it.
   */
  readonly isOpen?: boolean;
}

export const ChevronIcon: FC<ChevronIconProps> = ({ className, isOpen, ...props }) => (
  <ChevronDown
    {...props}
    className={cn(
      'ease-out motion-safe:transition-transform motion-safe:duration-200',
      isOpen === undefined ? '[[data-state=open]_&]:rotate-180' : { 'rotate-180': isOpen },
      className,
    )}
    data-slot='chevron-icon'
  />
);
