import { cn } from '../../../lib';

/**
 * Defines the treatment a control wears while it is held down, shared by the button, the segmented
 * control's segments and a menu's items.
 *
 * A control that opens a popup, which marks itself with `aria-haspopup`, takes no nudge: the popup
 * animates in at the same moment, and the two movements together read as a flicker.
 */
export const PressableClasses = cn(
  'transition-all duration-100',
  '[&:not([aria-haspopup])]:active:translate-y-[0.5px]',
  '[&:not([aria-haspopup])]:active:scale-[0.995]',
);
