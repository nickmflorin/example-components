import type { ComponentType, FC, ReactNode } from 'react';

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

import type { PaginationProps } from './Pagination';
import type { PaginationNextProps } from './PaginationNext';
import type { PaginationPreviousProps } from './PaginationPrevious';
import type { LinkDestination } from '../buttons/types/links';

import { Link } from '../buttons/Link';

import { pageWindow } from './page-window';
import { Pagination } from './Pagination';
import { PaginationContent } from './PaginationContent';
import { PaginationEllipsis } from './PaginationEllipsis';
import { PaginationItem } from './PaginationItem';
import { PaginationLink } from './PaginationLink';
import { PaginationNext } from './PaginationNext';
import { PaginationPrevious } from './PaginationPrevious';

export interface PagerLabels {
  readonly next: ReactNode;
  /**
   * The accessible name of the next control, since its text is hidden at phone width.
   */
  readonly nextLabel: string;
  readonly pageLabel: (page: number) => string;
  readonly previous: ReactNode;
  readonly previousLabel: string;
}

export interface PagerProps extends Omit<PaginationProps, 'children'> {
  /**
   * The link for a page: the consumer owns its URL contract, so the pager only asks.
   */
  readonly hrefFor: (page: number) => LinkDestination;
  readonly labels: PagerLabels;
  readonly page: number;
  readonly pageCount: number;
}

type PagerStepDirection = 'next' | 'previous';

const StepControl: Record<
  PagerStepDirection,
  ComponentType<PaginationNextProps & PaginationPreviousProps>
> = {
  next: PaginationNext,
  previous: PaginationPrevious,
};

interface PagerStepProps {
  readonly children: ReactNode;
  readonly direction: PagerStepDirection;
  readonly label: string;
  /**
   * The page the step links to, or null at an end, where the control stays disabled so the row
   * keeps its width.
   */
  readonly to: LinkDestination | null;
}

/**
 * Renders one of the pager's two step controls, as a link when there is a page to step to and as a
 * disabled control when there is not.
 *
 * A disabled step is an anchor with no `href` and `aria-disabled`, which leaves the tab order and
 * is announced as unavailable. A link made inert with `pointer-events-none` stays in the tab order
 * and is announced as a link.
 */
const PagerStep: FC<PagerStepProps> = ({ children, direction, label, to }) => {
  const Control = StepControl[direction];
  return to === null ? (
    <Control aria-disabled aria-label={label}>
      {children}
    </Control>
  ) : (
    <Control aria-label={label} asChild>
      <Link shouldPreserveScroll to={to}>
        {children}
      </Link>
    </Control>
  );
};

export const Pager: FC<PagerProps> = ({ hrefFor, labels, page, pageCount, ...props }) => {
  const count = Math.max(1, pageCount);
  return (
    <Pagination {...props}>
      <PaginationContent>
        <PaginationItem>
          <PagerStep
            direction='previous'
            label={labels.previousLabel}
            to={page > 1 ? hrefFor(page - 1) : null}
          >
            <ChevronLeftIcon />
            <span className='hidden sm:block'>{labels.previous}</span>
          </PagerStep>
        </PaginationItem>
        {pageWindow(page, count).map(entry =>
          entry.kind === 'gap' ? (
            <PaginationItem key={`gap-before-${entry.before}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={entry.page}>
              <PaginationLink
                aria-label={labels.pageLabel(entry.page)}
                asChild
                isActive={entry.page === page}
              >
                <Link shouldPreserveScroll to={hrefFor(entry.page)}>
                  {entry.page}
                </Link>
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PagerStep
            direction='next'
            label={labels.nextLabel}
            to={page < count ? hrefFor(page + 1) : null}
          >
            <span className='hidden sm:block'>{labels.next}</span>
            <ChevronRightIcon />
          </PagerStep>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};
