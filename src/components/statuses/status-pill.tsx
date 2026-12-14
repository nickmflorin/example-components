import * as React from 'react';

import { CircleCheck, LoaderCircle } from 'lucide-react';

import { cn } from '../../lib';

type StatusPillProps = React.ComponentProps<'span'> & {
  readonly status?: 'done' | 'process';
};

const StatusPill = ({ children, className, status = 'done', ...props }: StatusPillProps) => (
  <span
    className={cn(
      'inline-flex h-[22px] w-fit items-center justify-center gap-1 rounded-full border',
      'border-border px-1.5 text-xs font-medium tracking-[0.4px] whitespace-nowrap',
      'text-muted-foreground',
      className,
    )}
    data-slot='status-pill'
    data-status={status}
    {...props}
  >
    {status === 'done' ? (
      <CircleCheck aria-hidden='true' className='size-3 text-success-indicator' strokeWidth={2.5} />
    ) : (
      <LoaderCircle aria-hidden='true' className='size-3 text-muted-foreground' />
    )}
    {children}
  </span>
);

export { StatusPill };
