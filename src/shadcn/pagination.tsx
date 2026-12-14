import type { ComponentProps } from 'react';

import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

import type { VariantProps } from 'class-variance-authority';

import { cn } from '../lib';
import { HoverOutline } from '../style/focus';

const PaginationLinkShape =
  'inline-flex h-8 shrink-0 items-center rounded-lg bg-transparent outline outline-solid ' +
  '-outline-offset-1 outline-transparent';

const PaginationLinkTypography = 'leading-8 font-semibold tracking-[0.01em] whitespace-nowrap';

const PaginationLinkMotion = 'duration-160 ease-in-out';

const PaginationLinkFocus = 'focus-visible:ring-2 focus-visible:ring-ring/50';

const PaginationLinkIconRules = '[&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0';

const PaginationLinkHover = cn(HoverOutline, 'hover:bg-primary/8 hover:text-secondary');

const PaginationPageLayout = 'w-8 justify-center p-0 text-[13px] text-muted-foreground';

const PaginationPageMotion = 'hover:transition-[outline-color,background-color]';

const PaginationPageActive =
  'cursor-default outline-transparent bg-primary text-primary-foreground';

const PaginationStepLayout = 'gap-1.5 outline-foreground/25 px-3.5 text-xs text-foreground';

const PaginationStepMotion = 'transition-[color,outline-color,background-color,box-shadow]';

const PaginationStepDisabled =
  'aria-disabled:pointer-events-none ' +
  'aria-disabled:outline-[color:color-mix(in_oklab,var(--border)_85%,var(--card))] ' +
  'aria-disabled:text-[color:color-mix(in_oklab,var(--muted-foreground)_85%,var(--card))]';

const PaginationEllipsisLayout =
  'inline-flex h-8 w-6 items-center justify-center select-none text-[13px] font-semibold ' +
  'tracking-[0.08em]';

const PaginationEllipsisText =
  'text-[color:color-mix(in_oklab,var(--muted-foreground)_45%,var(--card))]';

const paginationLinkVariants = cva(
  cn(
    PaginationLinkShape,
    PaginationLinkTypography,
    PaginationLinkMotion,
    PaginationLinkFocus,
    PaginationLinkIconRules,
  ),
  {
    compoundVariants: [
      { className: PaginationLinkHover, isActive: false, variant: 'page' },
      { className: PaginationPageActive, isActive: true, variant: 'page' },
    ],
    defaultVariants: {
      isActive: false,
      variant: 'page',
    },
    variants: {
      isActive: {
        false: '',
        true: '',
      },
      variant: {
        page: cn(PaginationPageLayout, PaginationPageMotion),
        step: cn(
          PaginationStepLayout,
          PaginationStepMotion,
          PaginationLinkHover,
          PaginationStepDisabled,
        ),
      },
    },
  },
);

type PaginationProps = ComponentProps<'nav'>;

const Pagination = ({ className, ...props }: PaginationProps) => (
  <nav
    aria-label='pagination'
    className={cn('mx-auto flex w-full justify-center', className)}
    data-slot='pagination'
    role='navigation'
    {...props}
  />
);

type PaginationContentProps = ComponentProps<'ul'>;

const PaginationContent = ({ className, ...props }: PaginationContentProps) => (
  <ul
    className={cn('flex flex-row items-center gap-2', className)}
    data-slot='pagination-content'
    {...props}
  />
);

type PaginationItemProps = ComponentProps<'li'>;

const PaginationItem = ({ ...props }: PaginationItemProps) => (
  <li data-slot='pagination-item' {...props} />
);

interface PaginationLinkProps
  extends ComponentProps<'a'>, VariantProps<typeof paginationLinkVariants> {
  /**
   * Whether to render the caller's element, such as a router link, in place of the anchor, with the
   * pagination styling and attributes merged onto it, the way the shared button does.
   */
  readonly asChild?: boolean;
  readonly isActive?: boolean;
}

/**
 * Renders one pagination control.
 *
 * An anchor without an `href` is already out of the tab order, so a control under `aria-disabled`
 * is not a link switched off but a control that was never one.
 */
const PaginationLink = ({
  asChild = false,
  className,
  isActive,
  variant,
  ...props
}: PaginationLinkProps) => {
  const Comp = asChild ? Slot : 'a';
  return (
    <Comp
      aria-current={isActive ? 'page' : undefined}
      className={cn(paginationLinkVariants({ isActive, variant }), className)}
      data-active={isActive}
      data-slot='pagination-link'
      {...props}
    />
  );
};

type PaginationPreviousProps = Omit<PaginationLinkProps, 'variant'>;

/**
 * Renders the step to the previous page.
 *
 * A caller supplies its own content because the copy is the app's.
 */
const PaginationPrevious = ({ children, ...props }: PaginationPreviousProps) => (
  <PaginationLink aria-label='Go to previous page' {...props} variant='step'>
    {children ?? (
      <>
        <ChevronLeftIcon />
        <span className='hidden sm:block'>Previous</span>
      </>
    )}
  </PaginationLink>
);

type PaginationNextProps = Omit<PaginationLinkProps, 'variant'>;

/**
 * Renders the step to the next page.
 *
 * A caller supplies its own content because the copy is the app's.
 */
const PaginationNext = ({ children, ...props }: PaginationNextProps) => (
  <PaginationLink aria-label='Go to next page' {...props} variant='step'>
    {children ?? (
      <>
        <span className='hidden sm:block'>Next</span>
        <ChevronRightIcon />
      </>
    )}
  </PaginationLink>
);

type PaginationEllipsisProps = ComponentProps<'span'>;

const PaginationEllipsis = ({ className, ...props }: PaginationEllipsisProps) => (
  <span
    aria-hidden
    className={cn(PaginationEllipsisLayout, PaginationEllipsisText, className)}
    data-slot='pagination-ellipsis'
    {...props}
  >
    …<span className='sr-only'>More pages</span>
  </span>
);

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};

export type {
  PaginationContentProps,
  PaginationEllipsisProps,
  PaginationItemProps,
  PaginationLinkProps,
  PaginationNextProps,
  PaginationPreviousProps,
  PaginationProps,
};
