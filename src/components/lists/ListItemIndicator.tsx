import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../lib';

import { ListItemIndicatorVariant } from './types';

export interface ListItemIndicatorProps extends Omit<ComponentProps<'div'>, 'children'> {
  readonly label?: ReactNode;
  readonly variant: `${ListItemIndicatorVariant}`;
}

const DotClasses = {
  [ListItemIndicatorVariant.Filled]: 'bg-primary',
  [ListItemIndicatorVariant.Hollow]: 'border border-muted-foreground/40',
} as const satisfies Record<ListItemIndicatorVariant, string>;

export const ListItemIndicator: FC<ListItemIndicatorProps> = ({
  className,
  label,
  variant,
  ...props
}) => (
  <div
    data-slot='item-media'
    {...props}
    className={cn(
      'flex flex-col items-center justify-center',
      'size-6.5 shrink-0 self-start',
      className,
    )}
  >
    <span className={cn('size-2 shrink-0 rounded-full', DotClasses[variant])}>
      {label === undefined ? null : <span className='sr-only'>{label}</span>}
    </span>
  </div>
);
