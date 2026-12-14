import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface StripCountProps extends Omit<ComponentProps<'span'>, 'children'> {
  /**
   * The number of records the choice the control offers would list.
   */
  readonly count: number;
  /**
   * Whether the count holds the width of a two-digit figure rather than the width of the digits on
   * screen.
   *
   * @default false
   */
  readonly isWidthStabilizationEnabled?: boolean;
}

export const StripCount: FC<StripCountProps> = ({
  className,
  count,
  isWidthStabilizationEnabled = false,
  ...props
}) => {
  const classes = cn('font-semibold text-muted-foreground tabular-nums', className);
  if (!isWidthStabilizationEnabled) {
    return (
      <span {...props} className={classes}>
        {count}
      </span>
    );
  }
  return (
    <span
      {...props}
      className={cn(
        classes,
        'grid justify-items-center',
        "before:invisible before:col-start-1 before:row-start-1 before:content-['00']",
      )}
    >
      <span className='col-start-1 row-start-1'>{count}</span>
    </span>
  );
};
