import type { FC, HTMLAttributes } from 'react';

import { cn } from '../../lib';

export interface CardActionProps extends HTMLAttributes<HTMLElement> {}

export const CardAction: FC<CardActionProps> = ({ className, ...props }) => (
  <div
    {...props}
    className={cn(
      'ms-auto flex h-(--card-title-leading) shrink-0 items-center gap-1',
      '[&>*]:max-h-full',
      '[&>:not([data-slot=card-collapse-button])]:relative',
      '[&>:not([data-slot=card-collapse-button])]:z-10',
      className,
    )}
    data-slot='card-action'
  />
);
