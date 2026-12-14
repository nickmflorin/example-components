import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

export interface CardFooterProps extends ComponentProps<'div'> {}

export const CardFooter: FC<CardFooterProps> = ({ className, ...props }) => (
  <div
    {...props}
    className={cn('flex items-center px-(--card-padding-x) pb-(--card-padding-y)', className)}
    data-slot='card-footer'
  />
);
