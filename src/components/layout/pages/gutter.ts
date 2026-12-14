/**
 * Defines the class names that are applied to a {@link Page} to establish the gutter around the
 * {@link Page} and the edges of the parent container's view.
 *
 * The block-end class goes on a {@link Page}, and also on a scrolling {@link Panel} while the
 * page's offer of the gutter is open, so that the padding scrolls away with the content.
 */
export const PageGutters = {
  'block-end': 'pb-(--page-gutter-block,var(--page-gutter,1.5rem))',
  'block-start': 'pt-(--page-gutter-block,var(--page-gutter,1.5rem))',
  inline: 'px-(--page-gutter-inline,var(--page-gutter,1.5rem))',
};

export const PageBlockEndGutterBleedClasses =
  '-mb-[var(--page-gutter-block,var(--page-gutter,1.5rem))]';
