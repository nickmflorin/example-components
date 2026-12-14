import type { FC } from 'react';

import type { BaseTextareaProps } from '../text/textarea/BaseTextarea';

import { cn } from '../../../lib';
import { BaseTextarea } from '../text/textarea/BaseTextarea';

export const InputGroupTextarea: FC<BaseTextareaProps> = ({ className, ...props }) => (
  <BaseTextarea
    {...props}
    className={cn('flex-1 resize-none px-3 py-3', className)}
    data-slot='input-group-control'
  />
);
