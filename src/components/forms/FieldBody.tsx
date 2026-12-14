import type { ComponentProps, FC, ReactNode } from 'react';

import { cn } from '../../lib/class-names';

export interface FieldBodyProps extends ComponentProps<'div'> {
  /**
   * The field's helper text or error, shown beneath the children.
   */
  readonly message?: ReactNode;
}

export const FieldBody: FC<FieldBodyProps> = ({ children, message, ...props }) => (
  <div
    {...props}
    className={cn('flex flex-col gap-1.5', '[&>*]:w-full [&>.sr-only]:w-auto', props.className)}
    data-slot='field-body'
  >
    {children}
    {message}
  </div>
);
