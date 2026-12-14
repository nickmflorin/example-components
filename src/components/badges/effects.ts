/**
 * Defines the animated effects a badge can carry over its surface.
 */
export enum BadgeEffect {
  Halo = 'halo',
  Shimmer = 'shimmer',
}

export const BadgeEffectClasses = {
  [BadgeEffect.Halo]: 'badge-halo',
  [BadgeEffect.Shimmer]: 'badge-shimmer',
} as const satisfies Record<`${BadgeEffect}`, string>;
