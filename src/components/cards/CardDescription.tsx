import type { FC, HTMLAttributes } from 'react';

import { cn } from '../../lib';

export interface CardDescriptionProps extends HTMLAttributes<HTMLElement> {}

export const CardDescription: FC<CardDescriptionProps> = ({ className, ...props }) => (
  <p
    {...props}
    className={cn('text-sm text-muted-foreground', className)}
    data-slot='card-description'
  />
);
