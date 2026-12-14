import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib/class-names';
import { Label } from '../input/Label';

export interface FieldLabelProps extends ComponentProps<typeof Label> {}

export const FieldLabel: FC<FieldLabelProps> = props => (
  <Label
    {...props}
    className={cn(
      'group/field-label peer/field-label flex w-fit gap-2 leading-snug',
      'group-data-[disabled=true]/field:opacity-50',
      props.className,
    )}
    data-slot='field-label'
  />
);
