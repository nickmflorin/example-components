import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib/class-names';

export interface FieldDescriptionProps extends ComponentProps<'p'> {}

export const FieldDescription: FC<FieldDescriptionProps> = props => (
  <p
    {...props}
    className={cn(
      'text-sm leading-normal font-normal text-muted-foreground',
      'group-has-[[data-orientation=horizontal]]/field:text-balance',
      '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
      props.className,
    )}
    data-slot='field-description'
  />
);
