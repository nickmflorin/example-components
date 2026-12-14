/**
 * Defines the keyboard-focus ring.
 *
 * Keyboard focus is one dull gold style at half strength (`ring-ring/50`), drawn only on
 * `focus-visible`, so mouse focus and open or active states never draw it. The pressed look is a
 * separate style and does not reuse it.
 */
export const FocusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring/50';

/**
 * Defines the keyboard-focus outline, for elements that draw focus as an outline rather than a
 * ring.
 *
 * It is the same dull gold style at half strength as {@link FocusRing}, drawn only on
 * `focus-visible`, so mouse focus and open or active states never draw it.
 */
export const FocusOutline = 'focused:outline-focus';

/**
 * Defines the pressed look of a container whose `[data-press-target]` descendant is pressed.
 *
 * Only a descendant marked `[data-press-target]` triggers it, because `:active` matches every
 * ancestor of the pressed element, so a small action inside a row would otherwise press the row.
 */
export const PressOutlineWithin = 'pressed-within:outline-press';

/**
 * Defines the transition that animates the pressed look.
 *
 * Its property list names only `outline-color`, `outline-width` and `outline-offset`, so the hover
 * colour transition on the element is not displaced.
 */
export const PressTransition = [
  'motion-safe:transition-[outline-color,outline-width,outline-offset]',
  'motion-safe:duration-100',
  'motion-safe:ease-out',
].join(' ');

/**
 * Defines the keyboard-focus outline of a container whose descendant has focus.
 *
 * It is the same dull gold style at half strength as {@link FocusOutline}, drawn only on
 * `focus-visible`, so mouse focus and open or active states never draw it.
 */
export const FocusOutlineWithin = 'focused-within:outline-focus';

/**
 * Defines the outline an element draws while a pointer that can hover is over it.
 */
export const HoverOutline = 'hovered:outline-hover';

/**
 * Defines the outline a container draws while a pointer that can hover is over any descendant.
 */
export const HoverOutlineWithin = 'hovered-within:outline-hover';

/**
 * Defines the hover, focus and press outlines of an element in one class.
 *
 * A consumer that wants the whole consistent hover, focus and press behavior writes this one class,
 * while the per-state constants stay for a consumer that opts in to some states or out of others.
 */
export const InteractiveOutline = 'outline-interactive';

/**
 * Defines the hover, focus and press outlines of a container whose descendant is the target, in one
 * class.
 *
 * A consumer that wants the whole consistent hover, focus and press behavior writes this one class,
 * while the per-state constants stay for a consumer that opts in to some states or out of others.
 */
export const InteractiveOutlineWithin = 'outline-interactive-within';
