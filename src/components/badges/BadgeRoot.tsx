import type { ComponentProps, FC, MouseEventHandler, ReactNode } from 'react';

import { pruneObject } from '@example/lib/primitives';

import type { BadgeEffect } from './effects';
import type { Color } from '../../appearance/enums';
import type { BaseButtonProps } from '../buttons/BaseButton';
import type { LinkBaseProps, LinkDestination } from '../buttons/types/links';

import { colorAttributes } from '../../appearance/attributes';
import { FontFamily, FontWeight, Shape } from '../../appearance/enums';
import { FontFamilyClasses } from '../../appearance/fonts';
import { mergeAxes } from '../../appearance/precedence';
import { isSelectedFrom } from '../../appearance/selection';
import { ShapeClasses } from '../../appearance/shapes';
import { WeightClasses } from '../../appearance/weights';
import { cn } from '../../lib';
import { BaseButton } from '../buttons/BaseButton';
import { Link } from '../buttons/Link';

import { BadgeEffectClasses } from './effects';
import { BadgeDimensionClasses, BadgeGapClasses, BadgeSize, BadgeTextClasses } from './sizes';
import { BadgeVariant } from './variants';

interface BadgeLinkRootProps extends Omit<LinkBaseProps, 'to'> {
  readonly children?: ReactNode;
  readonly href: LinkDestination;
  readonly isLoading: boolean;
}

/**
 * Renders the badge's root as a link that leaves the tab order and cancels its click while the
 * badge loads.
 *
 * Neither `aria-disabled` nor `pointer-events-none` stops the Enter key from following an anchor's
 * link, so the link prevents its own click.
 */
const BadgeLinkRoot: FC<BadgeLinkRootProps> = ({
  children,
  href,
  isLoading,
  onClick,
  ...props
}) => (
  <Link
    {...props}
    aria-busy={isLoading || undefined}
    aria-disabled={isLoading ? true : props['aria-disabled']}
    onClick={event => {
      if (isLoading) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    }}
    tabIndex={isLoading ? -1 : props.tabIndex}
    to={href}
  >
    {children}
  </Link>
);

export interface BadgeRootOwnProps {
  readonly children?: ReactNode;
  readonly className?: string;
  readonly color: `${Color}`;
  readonly effect?: `${BadgeEffect}`;
  readonly font?: `${FontFamily}`;
  readonly fontWeight?: `${FontWeight}`;
  readonly isLoading: boolean;
  readonly isSelected?: boolean;
  readonly selectedColor?: `${Color}`;
  readonly selectedVariant?: BadgeSurfaceVariant;
  readonly shape?: `${Shape}`;
  readonly size?: `${BadgeSize}`;
  readonly variant: `${BadgeVariant}`;
}

/**
 * Defines the badge variants that draw a box around the badge's content.
 */
export type BadgeSurfaceVariant = Exclude<`${BadgeVariant}`, `${BadgeVariant.Compact}`>;

export interface BadgeRootHoverProps {
  readonly hoverColor?: `${Color}`;
  readonly hoverVariant?: BadgeSurfaceVariant;
}

export type BadgeRootStaticProps = Omit<
  ComponentProps<'div'>,
  'onClick' | keyof BadgeRootOwnProps
> & {
  readonly hoverColor?: never;
  readonly hoverVariant?: never;
  readonly href?: never;
  readonly isLocalized?: never;
  readonly onClick?: never;
  readonly prefetch?: never;
  readonly shouldPreserveScroll?: never;
};

export type BadgeRootPressableProps = BadgeRootHoverProps &
  Omit<
    BaseButtonProps,
    'asChild' | 'disabled' | 'isPressable' | 'onClick' | 'type' | keyof BadgeRootOwnProps
  > & {
    readonly href?: never;
    readonly isLocalized?: never;
    readonly onClick: MouseEventHandler<HTMLButtonElement>;
    readonly prefetch?: never;
    readonly shouldPreserveScroll?: never;
  };

export type BadgeRootLinkProps = BadgeRootHoverProps &
  Omit<BadgeLinkRootProps, keyof BadgeRootOwnProps>;

export type BadgeRootProps = (BadgeRootLinkProps | BadgeRootPressableProps | BadgeRootStaticProps) &
  BadgeRootOwnProps;

export const BadgeRoot: FC<BadgeRootProps> = ({
  children,
  className,
  color,
  effect,
  font,
  fontWeight,
  hoverColor,
  hoverVariant,
  isLoading,
  isSelected,
  selectedColor,
  selectedVariant,
  shape,
  size,
  variant,
  ...props
}) => {
  const hasDimensions = variant !== `${BadgeVariant.Compact}`;
  const rootClassName = cn(
    'relative inline-flex max-w-full min-w-0 items-center align-middle whitespace-nowrap',
    effect === undefined ? null : BadgeEffectClasses[effect],
    mergeAxes(
      'Badge',
      className,
      pruneObject({
        dimensions: hasDimensions
          ? {
              fallback: BadgeSize.Sm,
              record: BadgeDimensionClasses,
              value: size ?? BadgeSize.Sm,
            }
          : undefined,
        font: { fallback: FontFamily.InstrumentSans, record: FontFamilyClasses, value: font },
        fontWeight: { fallback: FontWeight.Medium, record: WeightClasses, value: fontWeight },
        gap: { fallback: BadgeSize.Sm, record: BadgeGapClasses, value: size ?? BadgeSize.Sm },
        shape: { fallback: Shape.Rounded, record: ShapeClasses, value: shape },
        text: { fallback: size ?? BadgeSize.Sm, record: BadgeTextClasses, value: undefined },
      }),
    ),
  );
  const interactiveClassName = cn(
    'cursor-pointer',
    'focus-visible:ring-2 focus-visible:ring-[color:var(--role-ring)] focus-visible:ring-inset',
    'aria-disabled:pointer-events-none aria-disabled:opacity-100',
    rootClassName,
  );
  const rootAttributes = {
    ...colorAttributes<`${BadgeVariant}`, BadgeSurfaceVariant>({
      color,
      hoverColor,
      hoverVariant,
      isSelected: isSelectedFrom({
        'aria-expanded': props['aria-expanded'],
        'aria-pressed': props['aria-pressed'],
        'aria-selected': props['aria-selected'],
        isSelected,
      }),
      selectedColor,
      selectedVariant,
      variant,
    }),
    'data-loading': isLoading || undefined,
    'data-slot': 'badge',
  };
  if (props.href !== undefined) {
    return (
      <BadgeLinkRoot
        {...props}
        {...rootAttributes}
        className={interactiveClassName}
        isLoading={isLoading}
      >
        {children}
      </BadgeLinkRoot>
    );
  }
  if (props.onClick !== undefined) {
    return (
      <BaseButton
        {...props}
        {...rootAttributes}
        className={interactiveClassName}
        isLoading={isLoading}
        type='button'
      >
        {children}
      </BaseButton>
    );
  }
  return (
    <div
      {...props}
      {...rootAttributes}
      aria-busy={isLoading || undefined}
      className={rootClassName}
    >
      {children}
    </div>
  );
};
