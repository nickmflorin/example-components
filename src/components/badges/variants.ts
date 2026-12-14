/**
 * Defines the looks a badge can take, a set of its own rather than the {@link ColorVariant} set
 * other controls share.
 */
export enum BadgeVariant {
  /**
   * The look with the text and icon in the badge's color and no surface, padding or fixed height.
   */
  Compact = 'compact',
  Ghost = 'ghost',
  Outlined = 'outlined',
  Soft = 'soft',
  Solid = 'solid',
}
