import type { FC } from 'react';

import type { CheckboxProps } from './Checkbox';
import type { CheckboxSize } from '../../../appearance/enums';

import { ControlSize } from '../../../appearance/enums';
import { ControlCheckboxSizes, ControlHeightClasses } from '../../../appearance/sizes';
import { cn } from '../../../lib/class-names';
import { useFieldControl } from '../../forms/hooks/use-field-control';

import { Checkbox } from './Checkbox';

export interface CheckboxControlProps extends Omit<CheckboxProps, 'size'> {
  /**
   * The size of the box itself, on the checkbox's own scale. Left out, it is the box size
   * {@link ControlCheckboxSizes} pairs with `size`.
   */
  readonly checkboxSize?: `${CheckboxSize}`;
  /**
   * The control size the checkbox occupies and marks. Inside a field it defaults to the field's
   * size.
   *
   * @default 'md'
   */
  readonly size?: `${ControlSize}`;
}

export const CheckboxControl: FC<CheckboxControlProps> = controlProps => {
  const {
    checkboxSize,
    className,
    size = ControlSize.Md,
    ...props
  } = useFieldControl(controlProps);
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center',
        ControlHeightClasses[size],
        className,
      )}
      data-slot='checkbox-control'
    >
      <Checkbox
        {...props}
        className={cn(
          'before:absolute before:inset-y-0 before:left-1/2 before:w-full before:min-w-6',
          'before:-translate-x-1/2',
        )}
        data-control-size={size}
        size={checkboxSize ?? ControlCheckboxSizes[size]}
      />
    </span>
  );
};
