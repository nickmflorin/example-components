import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

export type TabLabelProps = ComponentProps<'span'>;

export const TabLabel: FC<TabLabelProps> = ({ className, ...props }) => (
  <span
    {...props}
    className={cn(
      'inline-flex items-center gap-1.5 text-[13px] leading-5 font-semibold',
      className,
    )}
  />
);
