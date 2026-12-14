import type { FC } from 'react';

import type { DistributiveOmit } from '@example/lib/types';

import type { ButtonProps } from './Button';

import { ControlSize } from '../../appearance/enums';
import { ControlIconSizes, IconSizeClasses } from '../../appearance/sizes';
import { cn } from '../../lib/class-names';
import { ChevronIcon } from '../icons/ChevronIcon';

import { Button } from './Button';

export type DropdownButtonProps = DistributiveOmit<ButtonProps, 'asChild' | 'iconPosition'> & {
  /**
   * Whether the menu the button opens is showing.
   *
   * Left unset, the chevron turns with the `data-state` a menu trigger writes onto this button, so
   * a trigger needs no state of its own.
   */
  readonly isOpen?: boolean;
};

/**
 * Renders a button that opens a menu: its label and any icon at the leading edge, and a chevron
 * held at the trailing edge however wide the button is drawn.
 *
 * The button takes no slot: it composes two children and a slotted root admits exactly one, so a
 * caller needing its own element wraps this component rather than replacing its root.
 */
export const DropdownButton: FC<DropdownButtonProps> = ({ children, isOpen, ...props }) => (
  <Button {...props} iconPosition='left'>
    {children}
    <ChevronIcon
      className={cn('ml-auto', IconSizeClasses[ControlIconSizes[props.size ?? ControlSize.Md]])}
      isOpen={isOpen}
    />
  </Button>
);
