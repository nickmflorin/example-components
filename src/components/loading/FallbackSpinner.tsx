import type { ComponentProps, FC } from 'react';

import type { IconSize } from '../../appearance/enums';

import { cn } from '../../lib/class-names';

import { Spinner } from './Spinner';

export interface FallbackSpinnerProps extends ComponentProps<'span'> {
  readonly size?: `${IconSize}`;
}

export const FallbackSpinner: FC<FallbackSpinnerProps> = ({ className, size, ...props }) => (
  <span
    {...props}
    aria-hidden
    className={cn('absolute inset-0 flex items-center justify-center', className)}
    data-slot='fallback-spinner'
  >
    <Spinner className={size === undefined ? 'size-[1em]' : undefined} size={size} />
  </span>
);
