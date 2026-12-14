import type { ComponentProps, FC } from 'react';

import { ControlHeightClasses } from '../../../appearance/sizes';
import { cn } from '../../../lib';
import { InputGroupInput as GeneratedInputGroupInput } from '../../../shadcn/input-group';
import { useFieldControl } from '../../forms/hooks/use-field-control';

import { useInputGroupSize } from './context';

/**
 * Renders the input of an input group at the group's control height, wired to the label and the
 * messages of the field around it.
 *
 * The input takes an explicit height rather than filling the group, because a percentage height
 * resolves to auto inside a parent whose own height is auto.
 */
export const InputGroupInput: FC<
  Omit<ComponentProps<typeof GeneratedInputGroupInput>, 'size'>
> = inputProps => {
  const size = useInputGroupSize();
  const {
    'data-control-size': _fieldControlSize,
    size: _fieldSize,
    ...props
  } = useFieldControl(inputProps);
  return (
    <GeneratedInputGroupInput
      {...props}
      className={cn(ControlHeightClasses[size], props.className)}
    />
  );
};
