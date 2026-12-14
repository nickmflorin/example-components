import type { ComponentProps, FC } from 'react';

import type { ControlSize } from '../../appearance/enums';

import { cn } from '../../lib';
import { Input as GeneratedInput } from '../../shadcn/input';
import { inputSurfaceClasses } from '../../style/input-surface';
import { useFieldControl } from '../forms/hooks/use-field-control';

export interface InputProps extends Omit<ComponentProps<typeof GeneratedInput>, 'size'> {
  /**
   * The control's width in characters, set as the native `size` attribute.
   */
  readonly htmlSize?: number;
  /**
   * The control size the input is drawn at, distinct from the native attribute
   * {@link InputProps.htmlSize} sets.
   */
  readonly size?: `${ControlSize}`;
}

export const Input: FC<InputProps> = inputProps => {
  const { htmlSize, size, ...props } = useFieldControl(inputProps);
  return (
    <GeneratedInput
      {...props}
      className={cn(inputSurfaceClasses({ size }), props.className)}
      size={htmlSize}
    />
  );
};
