/**
 * Defines the hit area a control takes on a coarse pointer, wider than the control is drawn.
 *
 * Apple's Human Interface Guidelines set 44px as the minimum touch target, and the extension brings
 * a control drawn at 30px up to it without changing how the control looks.
 */
export const CoarsePointerTouchTarget = [
  'relative',
  'pointer-coarse:after:absolute',
  'pointer-coarse:after:-inset-1.75',
  "pointer-coarse:after:content-['']",
].join(' ');
