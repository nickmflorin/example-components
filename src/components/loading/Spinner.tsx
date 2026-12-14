import type { FC } from 'react';

import { LoaderCircle } from 'lucide-react';

import type { IconSize } from '../../appearance/enums';
import type { LucideProps } from 'lucide-react';

import { mergeAxes } from '../../appearance/precedence';
import { IconSizeClasses } from '../../appearance/sizes';
import { cn } from '../../lib/class-names';

export interface SpinnerProps extends Omit<LucideProps, 'size'> {
  readonly size?: `${IconSize}`;
}

/**
 * Renders a spinning loader icon.
 *
 * A caller's own animation class never stops it: a spinner that stops spinning is broken, not
 * restyled.
 */
export const Spinner: FC<SpinnerProps> = ({ className, size, ...props }) => (
  <LoaderCircle
    aria-hidden
    {...props}
    className={cn(
      size === undefined
        ? className
        : mergeAxes('Spinner', className, {
            size: { fallback: size, record: IconSizeClasses, value: size },
          }),
      'animate-spin',
    )}
  />
);
