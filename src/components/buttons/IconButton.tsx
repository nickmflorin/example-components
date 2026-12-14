import type { CSSProperties, FC, ReactElement, ReactNode } from 'react';

import { Slottable } from '@radix-ui/react-slot';
import type { DistributiveOmit } from '@example/lib/types';

import type { VariantButtonProps } from './VariantButton';
import type { IconSize } from '../../appearance/enums';
import type { VariantAxisProps } from '../../appearance/types';
import type { IconSource } from '../../lib/icons';

import { ColorVariant, ControlSize } from '../../appearance/enums';
import { mergeAxes } from '../../appearance/precedence';
import {
  ControlHeightClasses,
  ControlIconSizes,
  ControlSquareClasses,
  nearestControlSize,
} from '../../appearance/sizes';
import { cn } from '../../lib/class-names';
import { nodeHasRenderableContent } from '../../lib/react/react-nodes';
import { Icon } from '../icons/Icon';

import { ButtonVariantSizing } from './sizes';
import { VariantButton } from './VariantButton';

interface IconButtonSizeProps {
  readonly iconSize?: `${IconSize}`;
  /**
   * The control step the button is drawn at, or its height in pixels, whose icon takes the icon
   * size of the nearest control step.
   */
  readonly size?: `${ControlSize}` | number;
  /**
   * The content drawn after the icon, whose presence switches the button into its labelled layout.
   */
  readonly trailingLabel?: ReactNode;
}

export type IconButtonProps = DistributiveOmit<
  Exclude<VariantAxisProps<never>, { readonly variant: `${ColorVariant.Inline}` }>,
  'size'
> &
  IconButtonSizeProps &
  Omit<VariantButtonProps, 'aria-label' | 'asChild' | 'children' | keyof VariantAxisProps<never>> &
  (
    | {
        readonly 'aria-label': string;
        readonly asChild?: false;
        readonly children?: never;
      }
    | {
        readonly 'aria-label'?: string;
        readonly asChild: true;
        readonly children: ReactElement;
      }
  ) & {
    readonly icon: IconSource;
  };

interface IconButtonClassNameOptions extends Pick<
  IconButtonProps,
  'className' | 'size' | 'variant'
> {
  readonly isLabelled: boolean;
}

const iconButtonClassName = ({
  className,
  isLabelled,
  size,
  variant,
}: IconButtonClassNameOptions): string => {
  switch (ButtonVariantSizing[variant ?? ColorVariant.Solid]) {
    case 'bare':
      return mergeAxes('IconButton', className, {});
    case 'boxed':
      return cn(
        isLabelled
          ? 'min-w-(--icon-button-height) justify-start ps-(--icon-button-inset)'
          : ControlSquareClasses,
        mergeAxes('IconButton', className, {
          size:
            typeof size === 'number'
              ? {
                  fallback: 'pixel',
                  record: {
                    pixel: isLabelled ? 'h-(--icon-button-size)' : 'size-(--icon-button-size)',
                  },
                  value: 'pixel',
                }
              : { fallback: ControlSize.Md, record: ControlHeightClasses, value: size },
        }),
      );
  }
};

const usablePixelSize = (size: IconButtonProps['size']): IconButtonProps['size'] =>
  typeof size === 'number' && !(Number.isFinite(size) && size > 0) ? undefined : size;

const labelledIconButtonStyle = (
  size: IconButtonProps['size'],
  iconSize: `${IconSize}`,
): CSSProperties => ({
  '--icon-button-height':
    typeof size === 'number' ? `${size}px` : `var(--spacing-control-${size ?? ControlSize.Md})`,
  '--icon-button-inset': `calc((var(--icon-button-height) - var(--spacing-icon-${iconSize})) / 2)`,
});

interface IconButtonStyleOptions extends Pick<IconButtonProps, 'size' | 'style'> {
  readonly iconSize: `${IconSize}`;
  readonly isLabelled: boolean;
}

const iconButtonStyle = ({
  iconSize,
  isLabelled,
  size,
  style,
}: IconButtonStyleOptions): CSSProperties | undefined => {
  const sizedStyle =
    typeof size === 'number' ? { ...style, '--icon-button-size': `${size}px` } : style;
  return isLabelled ? { ...sizedStyle, ...labelledIconButtonStyle(size, iconSize) } : sizedStyle;
};

export const IconButton: FC<IconButtonProps> = ({
  children,
  className,
  icon,
  iconSize,
  size,
  style,
  trailingLabel,
  ...props
}) => {
  const usableSize = usablePixelSize(size);
  const isLabelled = nodeHasRenderableContent(trailingLabel);
  const resolvedIconSize =
    iconSize ??
    ControlIconSizes[
      typeof usableSize === 'number'
        ? nearestControlSize(usableSize)
        : (usableSize ?? ControlSize.Md)
    ];
  return (
    <VariantButton
      {...props}
      className={iconButtonClassName({
        className,
        isLabelled,
        size: usableSize,
        variant: props.variant,
      })}
      data-size={typeof usableSize === 'number' ? undefined : (usableSize ?? ControlSize.Md)}
      data-slot='icon-button'
      style={iconButtonStyle({ iconSize: resolvedIconSize, isLabelled, size: usableSize, style })}
    >
      <Icon aria-hidden icon={icon} isLoading={props.isLoading} size={resolvedIconSize} />
      {props.asChild === true ? <Slottable>{children}</Slottable> : null}
      {trailingLabel}
    </VariantButton>
  );
};
