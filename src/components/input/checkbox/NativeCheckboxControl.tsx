import type { ComponentProps, FC } from 'react';

import { CheckIcon } from 'lucide-react';

import type { CheckboxSize } from '../../../appearance/enums';

import { Color, ControlSize } from '../../../appearance/enums';
import {
  CheckboxSizeClasses,
  ControlCheckboxSizes,
  ControlHeightClasses,
} from '../../../appearance/sizes';
import { cn } from '../../../lib/class-names';
import { useFieldControl } from '../../forms/hooks/use-field-control';
import { Icon } from '../../icons/Icon';

export interface NativeCheckboxControlProps extends Omit<ComponentProps<'input'>, 'size' | 'type'> {
  /**
   * The size of the box, where it differs from the one the control's size sets.
   */
  readonly checkboxSize?: `${CheckboxSize}`;
  /**
   * The color role the checked box takes.
   *
   * @default 'primary'
   */
  readonly color?: `${Color}`;
  /**
   * The height of the control, which sets the size of the box.
   *
   * @default 'md'
   */
  readonly size?: `${ControlSize}`;
}

export const NativeCheckboxControl: FC<NativeCheckboxControlProps> = controlProps => {
  const {
    checkboxSize,
    className,
    color = Color.Primary,
    size = ControlSize.Md,
    ...props
  } = useFieldControl(controlProps);
  const { box, mark } = CheckboxSizeClasses[checkboxSize ?? ControlCheckboxSizes[size]];
  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center',
        ControlHeightClasses[size],
        className,
      )}
      data-color={color}
      data-slot='native-checkbox-control'
    >
      <input
        {...props}
        className={cn(
          'peer col-start-1 row-start-1 shrink-0 appearance-none',
          'shadow-xs transition-colors',
          'outline-offset-[-1px] outline-none',
          'not-aria-invalid:focused:outline-focus',
          'not-checked:border-checkbox-border not-checked:bg-checkbox-background',
          'not-checked:control-hover:border-checkbox-border-hover',
          'not-checked:control-hover:bg-checkbox-background-hover',
          'checked:border-(--role-fill) checked:bg-(--role-fill)',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'aria-invalid:outline-solid aria-invalid:outline-2 aria-invalid:outline-destructive',
          box,
        )}
        data-control-size={size}
        data-slot='checkbox'
        type='checkbox'
      />
      <Icon
        className={cn(
          'pointer-events-none invisible col-start-1 row-start-1 text-(--role-on-fill)',
          'peer-checked:visible',
          mark,
        )}
        icon={CheckIcon}
      />
    </span>
  );
};
