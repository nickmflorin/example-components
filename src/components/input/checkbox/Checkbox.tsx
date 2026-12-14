import type { ComponentProps, FC } from 'react';

import { CheckIcon, MinusIcon } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';

import { CheckboxSize, Color, ColorVariant } from '../../../appearance/enums';
import { mergeAxes } from '../../../appearance/precedence';
import { CheckboxSizeClasses } from '../../../appearance/sizes';
import { cn } from '../../../lib/class-names';
import { Icon } from '../../icons/Icon';

const CheckboxBoxClasses = Object.fromEntries(
  Object.entries(CheckboxSizeClasses).map(([size, { box }]) => [size, box]),
);

export interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  readonly color?: `${Color}`;
  /**
   * The size the box and its mark take, ahead of any size class the caller passes. Where it is
   * absent, a size class the caller passes sizes the box alone, and the mark keeps the default.
   *
   * @default 'md'
   */
  readonly size?: `${CheckboxSize}`;
}

export const Checkbox: FC<CheckboxProps> = ({ color = Color.Primary, size, ...props }) => (
  <CheckboxPrimitive.Root
    {...props}
    className={mergeAxes(
      'Checkbox',
      cn(
        'peer shrink-0',
        'shadow-xs transition-colors',
        'outline-offset-[-1px] outline-none',
        'not-aria-invalid:focused:outline-focus',
        'data-[state=unchecked]:border-checkbox-border',
        'data-[state=unchecked]:bg-checkbox-background',
        'data-[state=unchecked]:control-hover:border-checkbox-border-hover',
        'data-[state=unchecked]:control-hover:bg-checkbox-background-hover',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'aria-invalid:outline-solid aria-invalid:outline-2 aria-invalid:outline-destructive',
        props.className,
      ),
      { size: { fallback: CheckboxSize.Md, record: CheckboxBoxClasses, value: size } },
    )}
    data-color={color}
    data-slot='checkbox'
    data-variant={ColorVariant.Solid}
  >
    <CheckboxPrimitive.Indicator
      className='grid place-content-center text-current transition-none'
      data-slot='checkbox-indicator'
    >
      <Icon
        className={CheckboxSizeClasses[size ?? CheckboxSize.Md].mark}
        icon={props.checked === 'indeterminate' ? MinusIcon : CheckIcon}
      />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
);
