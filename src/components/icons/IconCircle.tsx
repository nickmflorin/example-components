import type { ComponentProps, FC } from 'react';

import { Status } from '../../appearance/enums';
import { cn } from '../../lib';

import { IconCircleContext } from './context';

export interface IconCircleProps extends ComponentProps<'span'> {
  /**
   * The status whose tint the circle wears, or the neutral tint when absent.
   */
  readonly status?: `${Status}`;
}

const StatusTints: Record<`${Status}`, string> = {
  [Status.Empty]: 'bg-empty-subtle text-empty-vivid ring-empty-muted',
  [Status.Error]: 'bg-error-subtle text-error-vivid ring-error-muted',
  [Status.Info]: 'bg-info-subtle text-info-vivid ring-info-muted',
  [Status.Success]: 'bg-success-subtle text-success-vivid ring-success-muted',
  [Status.Warning]: 'bg-warning-subtle text-warning-vivid ring-warning-muted',
};

const NeutralTint = 'bg-muted text-muted-foreground ring-border';

/**
 * Defines the share of the circle an icon placed directly inside it takes, so the circle's size is
 * the only size a caller sets and the icon follows it.
 *
 * The share is set on the icon in container units rather than as padding on the circle, because a
 * container unit resolves against an ancestor container and never against the element declaring it,
 * so the circle cannot pad itself by its own size.
 */
const IconFit = '[container-type:size] [&>svg]:size-[56cqmin]';

export const IconCircle: FC<IconCircleProps> = ({ children, className, status, ...props }) => (
  <span
    aria-hidden
    {...props}
    className={cn(
      'inline-flex aspect-square h-7 w-auto shrink-0 items-center justify-center',
      'rounded-full ring-1',
      IconFit,
      status === undefined ? NeutralTint : StatusTints[status],
      className,
    )}
  >
    <IconCircleContext value>{children}</IconCircleContext>
  </span>
);
