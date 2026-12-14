/**
 * Defines one position a pager draws: a page to link to, or a gap where the run skips numbers.
 */
export type PageWindowEntry =
  | { readonly before: number; readonly kind: 'gap' }
  | { readonly kind: 'page'; readonly page: number };

/**
 * Selects the pages a pager shows for a position in a set: the first, the last, the current page
 * and its neighbors within `siblings`, with a gap wherever the run skips a number.
 *
 * @param {number} page The current page, 1-based.
 * @param {number} pageCount How many pages the set has, at least 1.
 * @param {number} siblings How many neighbors to show on each side of the current page.
 */
export const pageWindow = (
  page: number,
  pageCount: number,
  siblings = 1,
): readonly PageWindowEntry[] => {
  const shown = new Set([1, pageCount]);
  for (let candidate = page - siblings; candidate <= page + siblings; candidate += 1) {
    if (candidate >= 1 && candidate <= pageCount) {
      shown.add(candidate);
    }
  }
  const pages = [...shown].sort((a, b) => a - b);
  return pages.flatMap((current, index): PageWindowEntry[] => {
    const previous = index === 0 ? undefined : pages[index - 1];
    return previous !== undefined && current - previous > 1
      ? [
          { before: current, kind: 'gap' },
          { kind: 'page', page: current },
        ]
      : [{ kind: 'page', page: current }];
  });
};
