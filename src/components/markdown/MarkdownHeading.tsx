import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

/**
 * Defines the heading levels a markdown block renders.
 *
 * Markdown admits six, and the renderer styles four: a fifth or sixth level in a document this
 * product renders is a heading nobody asked an author for, and it falls through to the user agent's
 * own styling rather than being given a step of its own.
 */
export type MarkdownHeadingOrder = 1 | 2 | 3 | 4;

const MarkdownHeadingClasses: Record<MarkdownHeadingOrder, string> = {
  1: cn(
    'mt-6 mb-2 text-xl',
    '@min-markdown/markdown:mt-8 @min-markdown/markdown:mb-3',
    '@min-markdown-wide/markdown:mt-10 @min-markdown-wide/markdown:mb-4',
    '@min-markdown-wide/markdown:text-2xl',
  ),
  2: cn(
    'mt-6 mb-2 border-b border-border/60 pb-1 text-lg',
    '@min-markdown/markdown:mt-8 @min-markdown/markdown:mb-3',
    '@min-markdown-wide/markdown:mt-10 @min-markdown-wide/markdown:mb-4',
    '@min-markdown-wide/markdown:text-xl',
  ),
  3: cn(
    'mt-4 mb-1.5 text-base',
    '@min-markdown/markdown:mt-6 @min-markdown/markdown:mb-2',
    '@min-markdown-wide/markdown:mt-8 @min-markdown-wide/markdown:mb-3',
    '@min-markdown-wide/markdown:text-lg',
  ),
  4: cn(
    'mt-3 mb-1 text-sm',
    '@min-markdown/markdown:mt-5 @min-markdown/markdown:mb-2',
    '@min-markdown-wide/markdown:mt-6 @min-markdown-wide/markdown:text-base',
  ),
};

const MarkdownHeadingTags: Record<MarkdownHeadingOrder, 'h1' | 'h2' | 'h3' | 'h4'> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
};

export interface MarkdownHeadingProps extends ComponentProps<'h1'> {
  /**
   * The level this heading renders at, which selects both the element and its step on the ramp.
   */
  readonly order: MarkdownHeadingOrder;
}

export const MarkdownHeading: FC<MarkdownHeadingProps> = ({ className, order, ...props }) => {
  const Heading = MarkdownHeadingTags[order];
  return (
    <Heading
      {...props}
      className={cn(
        'scroll-m-20 font-semibold tracking-tight text-foreground',
        { 'font-bold': order === 1 },
        MarkdownHeadingClasses[order],
        className,
      )}
    />
  );
};
