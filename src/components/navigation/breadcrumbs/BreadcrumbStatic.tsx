import type { FC } from 'react';

import type { BreadcrumbSegmentProps } from './BreadcrumbSegment';

import { cn } from '../../../lib';

import { BreadcrumbSegment } from './BreadcrumbSegment';

export type BreadcrumbStaticProps = BreadcrumbSegmentProps;

/**
 * Renders a segment that names a place without offering to take the reader there.
 *
 * A section whose own address only forwards elsewhere (a library that redirects to its first lane,
 * a settings root that opens the first enabled page) belongs in the trail because it says where the
 * reader is, and belongs there unlinked because following it would return them to the page they are
 * already on. It carries no hover treatment for the same reason, so nothing about it reads as
 * somewhere to go.
 */
export const BreadcrumbStatic: FC<BreadcrumbStaticProps> = ({ children, className, ...props }) => (
  <BreadcrumbSegment {...props} className={cn('text-muted-foreground', className)}>
    {children}
  </BreadcrumbSegment>
);
