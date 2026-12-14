import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib/class-names';

export interface FieldMessageProps extends ComponentProps<'div'> {}

export const FieldMessage: FC<FieldMessageProps> = props => (
  <div {...props} className={cn('text-xs leading-3.5 font-normal', props.className)} />
);
