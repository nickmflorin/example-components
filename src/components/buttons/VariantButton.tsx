import type { FC } from 'react';

import type { BaseButtonProps } from './BaseButton';
import type { ColorProps, SelectionProps, VariantAxisProps } from '../../appearance/types';

import { colorAttributes } from '../../appearance/attributes';
import { Color, ColorVariant, FontWeight, Shape } from '../../appearance/enums';
import { mergeAxes } from '../../appearance/precedence';
import { isSelectedFrom } from '../../appearance/selection';
import { ShapeClasses } from '../../appearance/shapes';
import { WeightClasses } from '../../appearance/weights';
import { cn } from '../../lib';

import { BaseButton } from './BaseButton';

export type VariantButtonProps = ColorProps &
  Omit<BaseButtonProps, 'color'> &
  SelectionProps &
  VariantAxisProps<never> & { readonly 'data-slot'?: string };

const isInlineVariant = (variant: VariantButtonProps['variant']): boolean =>
  variant === ColorVariant.Inline;

export const VariantButton: FC<VariantButtonProps> = ({
  className,
  color,
  fontWeight,
  hoverColor,
  hoverVariant,
  isSelected,
  selectedColor,
  selectedVariant,
  shape,
  variant,
  ...props
}) => (
  <BaseButton
    {...props}
    {...colorAttributes({
      color: color ?? Color.Primary,
      hoverColor,
      hoverVariant,
      isSelected: isSelectedFrom({ ...props, isSelected }),
      selectedColor,
      selectedVariant,
      variant: variant ?? ColorVariant.Solid,
    })}
    className={cn(
      'inline-flex shrink-0 items-center justify-center',
      'focus-visible:ring-[color:var(--role-ring,color-mix(in_oklab,var(--ring)_50%,transparent))]',
      mergeAxes(
        props['data-slot'] ?? 'VariantButton',
        className,
        isInlineVariant(variant)
          ? {}
          : {
              fontWeight: {
                fallback: FontWeight.Medium,
                record: WeightClasses,
                value: fontWeight,
              },
              shape: { fallback: Shape.Square, record: ShapeClasses, value: shape },
            },
      ),
    )}
  />
);
