import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

const LineClampClassNames = {
  1: 'truncate text-nowrap',
  3: 'line-clamp-3',
  4: 'line-clamp-4',
} as const;

export interface ListItemDescriptionProps extends ComponentProps<'p'> {
  readonly lineClamp?: keyof typeof LineClampClassNames;
}

export const ListItemDescription: FC<ListItemDescriptionProps> = ({
  className,
  lineClamp,
  ...props
}) => (
  <p
    data-slot='item-description'
    {...props}
    className={cn(
      'text-xs font-medium text-muted-foreground',
      '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
      lineClamp !== undefined && LineClampClassNames[lineClamp],
      className,
    )}
  />
);
