import type { FC, MouseEventHandler, ReactNode } from 'react';

import { Slot } from '@radix-ui/react-slot';

import type {
  BadgeRootLinkProps,
  BadgeRootOwnProps,
  BadgeRootPressableProps,
  BadgeRootStaticProps,
  BadgeSurfaceVariant,
} from './BadgeRoot';
import type { BadgeEffect } from './effects';
import type { IconSize } from '../../appearance/enums';
import type { IconSource } from '../../lib/icons';

import { Color } from '../../appearance/enums';
import { IconPosition, placeIcon } from '../../lib/icons';
import { nodeHasRenderableContent } from '../../lib/react/react-nodes';
import { Icon } from '../icons/Icon';
import { FallbackSpinner } from '../loading/FallbackSpinner';

import { BadgeClose } from './BadgeClose';
import { BadgeRoot } from './BadgeRoot';
import { BadgeIconSizes, BadgeSize } from './sizes';
import { BadgeVariant } from './variants';

interface BadgeOwnProps extends Pick<
  BadgeRootOwnProps,
  'className' | 'font' | 'fontWeight' | 'isSelected' | 'selectedColor' | 'shape' | 'size'
> {
  /**
   * Content at the badge's trailing edge, before the close button.
   *
   * An interactive affix inside a pressable or link badge nests interactive content inside a button
   * or a link, which HTML forbids. The props guard the obvious seams rather than every child, so
   * callers must not pass one there.
   */
  readonly affix?: ReactNode;
  readonly children?: ReactNode;
  readonly color?: `${Color}`;
  readonly hasLabelSlot?: boolean;
  readonly icon?: IconSource;
  readonly iconPosition?: `${IconPosition}`;
  readonly iconSize?: `${IconSize}`;
  readonly isLoading?: boolean;
}

type BadgeCloseOptions =
  | { readonly closeLabel?: never; readonly onClose?: never }
  | { readonly closeLabel?: string; readonly onClose: MouseEventHandler<HTMLButtonElement> };

/**
 * Defines the three root forms a badge takes: static, link and pressable.
 *
 * A link or pressable badge takes no close button, because a close button is itself a button and
 * HTML forbids interactive content inside a button or a link.
 */
type BadgeRootOptions =
  | (BadgeCloseOptions & BadgeRootStaticProps)
  | (BadgeRootLinkProps & { readonly closeLabel?: never; readonly onClose?: never })
  | (BadgeRootPressableProps & { readonly closeLabel?: never; readonly onClose?: never });

type BadgeVariantOptions =
  | {
      readonly effect?: `${BadgeEffect}`;
      readonly hoverVariant?: BadgeSurfaceVariant;
      readonly selectedVariant?: BadgeSurfaceVariant;
      readonly variant?: BadgeSurfaceVariant;
    }
  | {
      readonly effect?: never;
      readonly hoverVariant?: never;
      readonly selectedVariant?: never;
      readonly variant: `${BadgeVariant.Compact}`;
    };

export type BadgeProps = BadgeOwnProps & BadgeRootOptions & BadgeVariantOptions;

export const Badge: FC<BadgeProps> = ({
  affix,
  'aria-label': ariaLabel,
  children,
  closeLabel = 'Remove',
  color = Color.Neutral,
  effect,
  hasLabelSlot = false,
  icon,
  iconPosition = IconPosition.Left,
  iconSize,
  isLoading = false,
  onClose,
  size,
  variant = BadgeVariant.Soft,
  ...props
}) => {
  const Label = hasLabelSlot ? Slot : 'span';
  const isInteractive = props.href !== undefined || props.onClick !== undefined;
  const { isFallbackSpinnerVisible, leading, trailing } = placeIcon({
    icon,
    iconPosition,
    isLoading,
  });
  const glyphSize = iconSize ?? BadgeIconSizes[size ?? BadgeSize.Sm];
  return (
    <BadgeRoot
      {...props}
      aria-label={isInteractive ? ariaLabel : undefined}
      color={color}
      effect={effect}
      isLoading={isLoading}
      size={size}
      variant={variant}
    >
      {leading === null ? null : (
        <Icon
          aria-hidden
          data-slot='badge-icon'
          data-testid='badge-icon'
          icon={leading}
          isLoading={isLoading}
          size={glyphSize}
        />
      )}
      <Label className='relative min-w-0 truncate' data-slot='badge-label'>
        {children}
      </Label>
      {trailing === null ? null : (
        <Icon
          aria-hidden
          data-slot='badge-icon'
          data-testid='badge-icon'
          icon={trailing}
          isLoading={isLoading}
          size={glyphSize}
        />
      )}
      {isInteractive || ariaLabel === undefined ? null : (
        <span className='sr-only' data-slot='badge-sr-label'>
          {ariaLabel}
        </span>
      )}
      {isFallbackSpinnerVisible ? <FallbackSpinner size={glyphSize} /> : null}
      {nodeHasRenderableContent(affix) ? (
        <span
          className='relative inline-flex flex-none items-center'
          data-slot='badge-affix'
          data-testid='badge-affix'
        >
          {affix}
        </span>
      ) : null}
      {onClose === undefined ? null : <BadgeClose aria-label={closeLabel} onClick={onClose} />}
    </BadgeRoot>
  );
};
