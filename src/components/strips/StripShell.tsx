import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export type StripShellProps = ComponentProps<'div'>;

export const StripShell: FC<StripShellProps> = ({ className, ...props }) => (
  <div
    data-slot='strip-shell'
    {...props}
    className={cn(
      'gap-0.5 rounded-[10px] border p-1',
      'border-surface-raised-border bg-surface-raised',
      className,
    )}
  />
);
