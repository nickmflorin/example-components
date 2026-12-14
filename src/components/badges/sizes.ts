import { IconSize } from '../../appearance/enums';

/**
 * Defines the sizes a badge can take, on a scale of its own rather than the {@link ControlSize}
 * scale other controls share.
 */
export enum BadgeSize {
  Lg = 'lg',
  LgPlus = 'lg-plus',
  Md = 'md',
  Sm = 'sm',
  Xl = 'xl',
  Xs = 'xs',
}

export const BadgeDimensionClasses = {
  [BadgeSize.Lg]: 'h-7 px-3',
  [BadgeSize.LgPlus]: 'h-7.5 px-3',
  [BadgeSize.Md]: 'h-6 px-2.5',
  [BadgeSize.Sm]: 'h-5 px-2',
  [BadgeSize.Xl]: 'h-8 px-3.5',
  [BadgeSize.Xs]: 'h-4 px-1.5',
} as const satisfies Record<`${BadgeSize}`, string>;

/**
 * Defines the icon size each badge size takes when the caller names no icon size.
 */
export const BadgeIconSizes = {
  [BadgeSize.Lg]: IconSize.Sm,
  [BadgeSize.LgPlus]: IconSize.Sm,
  [BadgeSize.Md]: IconSize.Sm,
  [BadgeSize.Sm]: IconSize.Xs,
  [BadgeSize.Xl]: IconSize.Sm,
  [BadgeSize.Xs]: IconSize.Xs,
} as const satisfies Record<`${BadgeSize}`, IconSize>;

export const BadgeGapClasses = {
  [BadgeSize.Lg]: 'gap-1.5',
  [BadgeSize.LgPlus]: 'gap-1.5',
  [BadgeSize.Md]: 'gap-1.5',
  [BadgeSize.Sm]: 'gap-1',
  [BadgeSize.Xl]: 'gap-2',
  [BadgeSize.Xs]: 'gap-1',
} as const satisfies Record<`${BadgeSize}`, string>;

export const BadgeTextClasses = {
  [BadgeSize.Lg]: 'text-sm leading-5',
  [BadgeSize.LgPlus]: 'text-sm leading-5',
  [BadgeSize.Md]: 'text-sm leading-5',
  [BadgeSize.Sm]: 'text-xs leading-4',
  [BadgeSize.Xl]: 'text-sm leading-5',
  [BadgeSize.Xs]: 'text-xs leading-4',
} as const satisfies Record<`${BadgeSize}`, string>;
