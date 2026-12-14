import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface StripSelectedSurfaceProps extends Omit<ComponentProps<'span'>, 'children'> {
  /**
   * Whether the surface wears the gold edge.
   *
   * @default false
   */
  readonly isOutlined?: boolean;
}

export const StripSelectedSurface: FC<StripSelectedSurfaceProps> = ({
  className,
  isOutlined = false,
  ...props
}) => (
  <span
    aria-hidden
    data-slot='strip-selected-surface'
    {...props}
    className={cn(
      'border-transparent bg-surface-raised-border',
      { 'border-primary': isOutlined },
      className,
    )}
  />
);
