import type { ComponentProps, FC } from 'react';
import { Fragment } from 'react';

import { cn, flattenChildren } from '../../lib';

export interface BylineProps extends ComponentProps<'p'> {}

/**
 * Renders its present children as one wrapping line, separated by middle dots.
 *
 * The middle dot is the separator settled for lists, and this line serves any text rather than list
 * rows alone.
 */
export const Byline: FC<BylineProps> = ({ children, className, ...props }) => (
  <p {...props} className={cn('flex flex-wrap items-center gap-x-2 gap-y-1', className)}>
    {flattenChildren(children).map((child, index) => (
      <Fragment key={index}>
        {index > 0 ? (
          <span aria-hidden='true' className='text-muted-foreground'>
            ·
          </span>
        ) : null}
        {child}
      </Fragment>
    ))}
  </p>
);
