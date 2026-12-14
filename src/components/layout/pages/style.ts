export const PageKickerClassNames = 'text-xs font-semibold text-primary uppercase tracking-[0.1em]';

/**
 * Defines the inline-end inset that keeps a page's content clear of its scrollbar.
 *
 * A scrollbar is drawn at the inline edge of the scrollport it belongs to, and an overlay scrollbar
 * (macOS, and any platform configured for one) is painted over the content rather than taking its
 * width out of the layout. Without an inset the bar therefore lands on top of whatever sits at that
 * edge, which against a bordered card reads as a bar drawn through the border.
 *
 * The value is a hair over the width of an overlay bar and its margin. It is deliberately not the
 * page gutter: the gutter separates content from the edge of the surface, while this separates
 * content from a bar that may or may not be there, and a full gutter would strand the bar in
 * whitespace.
 *
 * The inset uses a logical property because both web workspaces set `dir` from the active locale,
 * so a physical `pr-2` would inset the wrong side under a right-to-left (RTL) locale.
 */
export const ScrollbarClearanceClasses = 'data-overflowing:pe-2';

/**
 * Defines the end clearance a section's header and footer take while the section's body overflows,
 * so they end where the body's content ends rather than overhanging it by the scrollbar's room.
 */
export const SectionScrollbarClearanceClasses =
  '[:where(&:has(>[data-overflowing]))>:not([data-overflowing])]:pe-2';

export const PageHeaderScrollbarClearanceClasses =
  '[[data-page]:has([data-page-scroller][data-overflowing])_&]:pe-2';
