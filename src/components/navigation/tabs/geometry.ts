/**
 * Defines where a rail's indicator sits, and how it should get there.
 *
 * The box is measured against the rail rather than the viewport, so the indicator positions itself
 * absolutely inside the rail and needs no recomputation when the page scrolls.
 */
export interface TabIndicatorPlacement {
  /**
   * The height of the tab the indicator covers, in pixels.
   */
  readonly height: number;
  /**
   * Whether the indicator travels across to this placement or appears at it, decided by the
   * distance of the move alone: the reader's motion preference is the stylesheet's to honor, which
   * gates the transition behind `motion-safe:`.
   */
  readonly isSliding: boolean;
  /**
   * The indicator's offset from the rail's left edge, in pixels.
   */
  readonly left: number;
  /**
   * The indicator's offset from the rail's top edge, in pixels.
   */
  readonly top: number;
  /**
   * The width of the tab the indicator covers, in pixels.
   */
  readonly width: number;
}

/**
 * Collects a rail's tabs, in document order.
 *
 * The order is read from the DOM rather than from a registry the tabs write to, because the
 * composed form hands the rail opaque children it cannot enumerate any other way.
 *
 * The selector is the slot marker rather than `[role="tab"]`, because a navigating rail carries no
 * tab roles and its indicator still has to find the boxes it measures.
 */
export const findTabElements = (list: HTMLElement): readonly HTMLElement[] =>
  Array.from(list.querySelectorAll<HTMLElement>('[data-slot="tab"]'));

/**
 * Collects the tabs a rail shows, in document order.
 *
 * A `display:none` tab measures 0×0 and cannot take focus.
 */
export const findShownTabElements = (list: HTMLElement): readonly HTMLElement[] =>
  findTabElements(list).filter(tab => getComputedStyle(tab).display !== 'none');

/**
 * Collects the values of the tabs a rail currently shows inline.
 */
export const findShownTabValues = (list: HTMLElement): ReadonlySet<string> =>
  new Set(
    findShownTabElements(list).flatMap(tab =>
      tab.dataset.stripItem === undefined ? [] : [tab.dataset.stripItem],
    ),
  );

/**
 * Locates a tab on the rail by the value it carries.
 *
 * @param {readonly HTMLElement[]} tabs The rail's tabs, in document order.
 * @param {null | string} value The value to look for. A null value matches no tab.
 *
 * @returns {number} The tab's index, or -1 when no tab on the rail carries the value.
 */
export const indexOfTabValue = (tabs: readonly HTMLElement[], value: null | string): number =>
  tabs.findIndex(tab => tab.dataset.value === value);

/**
 * Measures the box a tab occupies within its rail.
 *
 * @returns {Omit<TabIndicatorPlacement, 'isSliding'>}
 *   The tab's box, which is every part of a {@link TabIndicatorPlacement} except the decision about
 *   how the indicator travels to it.
 */
export const measureTab = (tab: HTMLElement): Omit<TabIndicatorPlacement, 'isSliding'> => ({
  height: tab.offsetHeight,
  left: tab.offsetLeft,
  top: tab.offsetTop,
  width: tab.offsetWidth,
});

/**
 * Defines one move of the indicator, as the indices it runs between and the distance it may cover.
 */
export interface TabSlideDistance {
  /**
   * The tab the indicator is leaving, by its index on the rail, or -1 for a first placement that
   * has no tab to leave.
   */
  readonly fromIndex: number;
  /**
   * The distance the indicator may travel, in tab positions, before the transition snaps instead of
   * sliding.
   */
  readonly maxDistance: number;
  /**
   * The tab the indicator is moving to, by its index on the rail.
   */
  readonly toIndex: number;
}

/**
 * Returns whether the indicator should travel between two tabs rather than jump to the new one.
 *
 * A jump longer than {@link TabSlideDistance.maxDistance} positions reads as a smear across the
 * whole rail rather than as a move, so the indicator snaps instead. A first placement arrives here
 * as a `fromIndex` of -1.
 *
 * A move that stays put is the rail being re-measured under an indicator that never left its tab,
 * as a font resolving after first paint, a locale switch or a count reaching two digits produces.
 * The tab has already been laid out at its new box, so animating would drag the indicator visibly
 * behind it, and snapping corrects it in the same frame.
 */
export const isSlideWithinDistance = ({
  fromIndex,
  maxDistance,
  toIndex,
}: TabSlideDistance): boolean =>
  fromIndex !== -1 && fromIndex !== toIndex && Math.abs(toIndex - fromIndex) <= maxDistance;
