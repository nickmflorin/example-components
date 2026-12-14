import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib/class-names';

import { FieldOrientation } from './types';

export interface FieldContainerProps extends ComponentProps<'div'> {
  readonly 'data-invalid'?: never;
  readonly 'data-orientation'?: never;
  /**
   * Whether the field is drawn as holding an invalid value.
   *
   * @default false
   */
  readonly isInvalid?: boolean;
  /**
   * The direction the field lays its parts out in.
   *
   * @default 'vertical'
   */
  readonly orientation?: `${FieldOrientation}`;
}

export const FieldContainer: FC<FieldContainerProps> = ({
  isInvalid = false,
  orientation = FieldOrientation.Vertical,
  ...props
}) => (
  <div
    role='group'
    {...props}
    className={cn(
      'group/field flex w-full gap-3 data-[invalid=true]:text-destructive',
      'flex-col [&>*]:w-full [&>.sr-only]:w-auto',
      props.className,
    )}
    data-invalid={isInvalid}
    data-orientation={orientation}
    data-slot='field'
  />
);
