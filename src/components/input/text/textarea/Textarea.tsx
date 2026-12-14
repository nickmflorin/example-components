import type { ComponentProps, FC } from 'react';

import { cn } from '../../../../lib';
import { inputSurfaceClasses } from '../../../../style/input-surface';
import { useFieldControl } from '../../../forms/hooks/use-field-control';

import { BaseTextarea } from './BaseTextarea';

export interface TextareaProps extends ComponentProps<typeof BaseTextarea> {}

export const Textarea: FC<TextareaProps> = props => {
  const control = useFieldControl(props);
  return (
    <BaseTextarea
      {...props}
      aria-describedby={control['aria-describedby']}
      aria-invalid={control['aria-invalid']}
      aria-labelledby={control['aria-labelledby']}
      className={cn(inputSurfaceClasses({ height: 'none' }), 'px-3 py-2', props.className)}
      id={control.id}
    />
  );
};
