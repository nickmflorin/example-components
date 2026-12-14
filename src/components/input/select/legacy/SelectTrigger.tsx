import type { ComponentProps, FC } from 'react';

import { ControlSize } from '../../../../appearance/enums';
import { cn } from '../../../../lib';
import { SelectTrigger as GeneratedSelectTrigger } from '../../../../shadcn/select';
import { inputSurfaceClasses } from '../../../../style/input-surface';
import { useFieldControl } from '../../../forms/hooks/use-field-control';

export interface SelectTriggerProps extends Omit<
  ComponentProps<typeof GeneratedSelectTrigger>,
  'size'
> {
  readonly size?: `${ControlSize}`;
}

export const SelectTrigger: FC<SelectTriggerProps> = triggerProps => {
  const { size, ...props } = useFieldControl(triggerProps);
  return (
    <GeneratedSelectTrigger
      {...props}
      className={cn(inputSurfaceClasses({ height: 'row', size }), props.className)}
      data-size={size ?? ControlSize.Md}
    />
  );
};
