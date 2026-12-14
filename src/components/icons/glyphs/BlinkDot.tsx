import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

export type BlinkDotProps = ComponentProps<'span'>;

export const BlinkDot: FC<BlinkDotProps> = ({ className, ...props }) => (
  <span
    {...props}
    aria-hidden
    className={cn(
      'blink-dot relative inline-block size-[0.38em] flex-none translate-y-[0.06em] rounded-full',
      'bg-current',
      className,
    )}
  />
);
