import type { FC } from 'react';

import { Slottable } from '@radix-ui/react-slot';
import { pruneObject } from '@example/lib/primitives';

import type { VariantButtonProps } from './VariantButton';
import type { IconSize } from '../../appearance/enums';
import type { VariantAxisProps } from '../../appearance/types';
import type { IconSource } from '../../lib/icons';

import { ColorVariant, ControlSize, FontSize } from '../../appearance/enums';
import { mergeAxes } from '../../appearance/precedence';
import { ControlIconSizes, ControlLeadingClasses } from '../../appearance/sizes';
import { cn } from '../../lib/class-names';
import { IconPosition, placeIcon } from '../../lib/icons';
import { Icon } from '../icons/Icon';
import { FallbackSpinner } from '../loading/FallbackSpinner';

import { BareButtonSizeClasses, ButtonSizeClasses, ButtonVariantSizing } from './sizes';
import { VariantButton } from './VariantButton';

/**
 * Defines the font sizes a caller may set a button's label in, in place of its size's own.
 */
export type ButtonFontSize = Extract<
  `${FontSize}`,
  `${FontSize.Sm | FontSize.Xs | FontSize.XsPlus}`
>;

type WithButtonFontSize<Axes> = Axes extends { readonly variant: `${ColorVariant.Inline}` }
  ? Axes & { readonly fontSize?: never }
  : Axes & { readonly fontSize?: ButtonFontSize };

const ButtonFontSizeClasses = {
  [FontSize.Sm]: 'text-sm',
  [FontSize.Xs]: 'text-xs',
  [FontSize.XsPlus]: 'text-xs-plus',
} as const satisfies Record<ButtonFontSize, string>;

type ButtonAxisProps = WithButtonFontSize<VariantAxisProps<`${ControlSize}`>>;

export type ButtonProps = ButtonAxisProps &
  Omit<VariantButtonProps, keyof VariantAxisProps<never>> & {
    readonly icon?: IconSource;
    readonly iconPosition?: `${IconPosition}`;
    readonly iconSize?: `${IconSize}`;
  };

/**
 * Resolves a boxed or bare button's classes, with an explicit font size and then the size's line
 * height applied after every other axis.
 *
 * tailwind-merge keeps the last of two font-size classes and drops an earlier line-height class
 * whenever a later font-size class follows it, so both are appended once the axes have merged
 * rather than left to their order.
 */
const sizedButtonClassName = ({
  className,
  fontSize,
  size,
  sizeClasses,
}: Pick<ButtonProps, 'className' | 'fontSize' | 'size'> & {
  readonly sizeClasses: Readonly<Record<`${ControlSize}`, string>>;
}): string => {
  const resolvedSize = size ?? ControlSize.Md;
  return cn(
    mergeAxes(
      'Button',
      className,
      pruneObject({
        fontSize:
          fontSize === undefined
            ? undefined
            : { fallback: fontSize, record: ButtonFontSizeClasses, value: fontSize },
        lineHeight: { fallback: resolvedSize, record: ControlLeadingClasses, value: resolvedSize },
        size: { fallback: ControlSize.Md, record: sizeClasses, value: size },
      }),
    ),
    fontSize === undefined ? null : ButtonFontSizeClasses[fontSize],
    ControlLeadingClasses[resolvedSize],
  );
};

const buttonClassName = ({
  className,
  fontSize,
  size,
  variant,
}: Pick<ButtonProps, 'className' | 'fontSize' | 'size' | 'variant'>): string => {
  switch (ButtonVariantSizing[variant ?? ColorVariant.Solid]) {
    case 'bare':
      return sizedButtonClassName({
        className,
        fontSize,
        size,
        sizeClasses: BareButtonSizeClasses,
      });
    case 'boxed':
      return sizedButtonClassName({ className, fontSize, size, sizeClasses: ButtonSizeClasses });
    case 'inline':
      return cn('align-baseline text-[length:inherit] leading-[inherit]', className);
  }
};

export const Button: FC<ButtonProps> = ({
  children,
  className,
  fontSize,
  icon,
  iconPosition = IconPosition.Left,
  iconSize,
  size,
  ...props
}) => {
  const placement = placeIcon({ icon, iconPosition, isLoading: props.isLoading === true });
  const isInline = props.variant === ColorVariant.Inline;
  const glyphSize = isInline ? iconSize : (iconSize ?? ControlIconSizes[size ?? ControlSize.Md]);
  const glyphClassName = isInline && iconSize === undefined ? 'size-[1em]' : undefined;
  return (
    <VariantButton
      {...props}
      className={buttonClassName({ className, fontSize, size, variant: props.variant })}
      data-size={isInline ? undefined : (size ?? ControlSize.Md)}
      data-slot='button'
    >
      {placement.leading === null ? null : (
        <Icon
          className={glyphClassName}
          icon={placement.leading}
          isLoading={props.isLoading}
          size={glyphSize}
        />
      )}
      <Slottable>{children}</Slottable>
      {placement.trailing === null ? null : (
        <Icon
          className={glyphClassName}
          icon={placement.trailing}
          isLoading={props.isLoading}
          size={glyphSize}
        />
      )}
      {placement.isFallbackSpinnerVisible ? <FallbackSpinner size={glyphSize} /> : null}
    </VariantButton>
  );
};
