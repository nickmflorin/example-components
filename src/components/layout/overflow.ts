import { cn } from '../../lib';

const ScrollingOverflowClasses = 'overflow-y-auto overflow-x-hidden';

/**
 * Defines the class that makes a layout region the containing block of what it clips.
 *
 * Overflow clips only the descendants whose containing block chain runs through the region, and an
 * absolutely positioned box answers to the nearest positioned ancestor rather than to the nearest
 * clipping one. A visually hidden label (`sr-only` is `position: absolute`) inside a region that
 * defines no `position` therefore escapes to the document, where one past the fold extends the
 * scrollable height and the whole page scrolls while every region reports no overflow.
 *
 * The class is composed first rather than last, because it is a default and not a guarantee: a
 * caller placing a region with `absolute` or `sticky` still gets a containing block, so its own
 * position wins.
 */
const ContainingBlockClasses = 'relative';

/**
 * Merges the classes of a layout region, composing `overflow-hidden` after everything passed in.
 *
 * Layout regions exist to guarantee scroll containment, and an `overflow-y-auto` arriving through a
 * caller's `className` breaks that invariant invisibly: nothing looks wrong until the content is
 * long enough to overflow and a second scroll container appears on an axis meant to have one.
 * {@link cn} is tailwind-merge, which resolves a conflict in favour of the last occurrence, so the
 * region's own value wins while every other class the caller passed still applies.
 *
 * Every helper also leads with {@link ContainingBlockClasses}, because a region that clips must be
 * the ancestor its absolutely positioned descendants are positioned against, or the clip does not
 * reach them.
 *
 * The caller's class is ordered rather than filtered: it is never stripped or parsed out, so it
 * stays visible in the DOM for whoever is debugging, and no Tailwind matcher has to recognize
 * variants, arbitrary values or important modifiers to get the result right.
 *
 * @param {(string | undefined)[]} classNames
 *   The region's own classes and the caller's `className`, in the order they are to be merged.
 *
 * @returns {string}
 *   The merged class list, leading with `relative` and carrying `overflow-hidden` last.
 */
export const forceHiddenOverflow = (...classNames: (string | undefined)[]): string =>
  cn(ContainingBlockClasses, ...classNames, 'overflow-hidden');

/**
 * Merges the classes of a layout region that either scrolls or hides both of its axes.
 *
 * At rest the region is exactly {@link forceHiddenOverflow}, because a page is the outermost box of
 * the surface, so a scroll it did not declare belongs to a region inside it rather than to the
 * page.
 *
 * The ordering contract is {@link forceHiddenOverflow}'s, unchanged.
 *
 * @param {boolean} isScrollable Whether the region is the scroll container on its block axis.
 * @param {(string | undefined)[]} classNames
 *   The region's own classes and the caller's `className`, in the order they are to be merged.
 *
 * @returns {string} The merged class list, carrying the region's own overflow classes last.
 */
export const forceScrollOrHiddenOverflow = (
  isScrollable: boolean,
  ...classNames: (string | undefined)[]
): string =>
  isScrollable
    ? cn(ContainingBlockClasses, ...classNames, ScrollingOverflowClasses)
    : forceHiddenOverflow(...classNames);

/**
 * Merges the classes of a layout region that either scrolls or clips its inline axis.
 *
 * At rest the region carries `overflow-x-clip` alone, which leaves `overflow-y` computing to
 * `visible`, where an `overflow-x-hidden` written by itself computes `overflow-y` to `auto` and
 * grows a scrollbar on a region declared non-scrollable. The value `clip` also forbids programmatic
 * scrolling, so a focused off-screen child cannot silently scroll a region that has no way to
 * scroll back.
 *
 * The ordering contract is {@link forceHiddenOverflow}'s, unchanged.
 *
 * @param {boolean} isScrollable Whether the region is the scroll container on its block axis.
 * @param {(string | undefined)[]} classNames
 *   The region's own classes and the caller's `className`, in the order they are to be merged.
 *
 * @returns {string} The merged class list, carrying the region's own overflow classes last.
 */
export const forceScrollOrClipOverflow = (
  isScrollable: boolean,
  ...classNames: (string | undefined)[]
): string =>
  cn(
    ContainingBlockClasses,
    ...classNames,
    isScrollable ? ScrollingOverflowClasses : 'overflow-x-clip',
  );
