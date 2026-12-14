import type { ComponentProps, FC } from 'react';

import type { ActionControlPill } from './types';

import { cn } from '../../../lib';

export interface ActionControlPillLabelProps extends Omit<ComponentProps<'span'>, 'children'> {
  readonly label: ActionControlPill['label'];
}

/**
 * Renders the short label a pill opens to while its group is expanded.
 *
 * The gap and the end padding sit on the innermost of three nested spans, inside an unpadded middle
 * span that hides its overflow, because under border-box sizing padding sets a floor on an item's
 * width, so a `0fr` grid column collapses to zero only when its item has no padding of its own.
 */
export const ActionControlPillLabel: FC<ActionControlPillLabelProps> = ({
  className,
  label,
  ...props
}) => (
  <span
    {...props}
    aria-hidden
    className={cn(
      'grid grid-cols-[0fr]',
      'group-data-[expanded]/action-group:grid-cols-[1fr]',
      'motion-safe:transition-[grid-template-columns]',
      'motion-safe:duration-(--duration-base) motion-safe:ease-(--ease-standard)',
      className,
    )}
  >
    <span className='min-w-0 overflow-hidden'>
      <span
        className={cn(
          'block w-max max-w-64 truncate',
          'ps-[calc(var(--icon-button-inset)+var(--spacing)*2.5)]',
          'pe-[calc(var(--icon-button-inset)+8px)]',
          'text-foreground text-xs-plus leading-5 font-medium',
          'opacity-0',
          'group-data-[expanded]/action-group:opacity-100',
          'motion-safe:group-data-[expanded]/action-group:delay-(--duration-base)',
          'motion-safe:transition-opacity',
          'motion-safe:duration-(--duration-fast) motion-safe:ease-(--ease-standard)',
        )}
      >
        {label}
      </span>
    </span>
  </span>
);
