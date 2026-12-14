/**
 * Defines the paddings a card's body can take.
 */
export enum CardContentDensity {
  Regular = 'regular',
  Relaxed = 'relaxed',
}

/**
 * Defines the sizes a card header's text can take.
 */
export enum CardSize {
  Large = 'lg',
  Medium = 'md',
  Small = 'sm',
}

/**
 * Defines the class names that set a card header's text size for each {@link CardSize}.
 */
export const CardSizeClassNames = {
  [CardSize.Large]: 'text-lg',
  [CardSize.Medium]: 'text-base',
  [CardSize.Small]: 'text-sm',
} as const satisfies Record<CardSize, string>;
