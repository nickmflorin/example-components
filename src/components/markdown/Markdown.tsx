import type { ComponentProps, FC } from 'react';
import { useMemo } from 'react';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import type { Components } from 'react-markdown';

import { cn } from '../../lib';

import { MarkdownBlockQuote } from './MarkdownBlockQuote';
import { MarkdownCode } from './MarkdownCode';
import { MarkdownHeading } from './MarkdownHeading';
import { MarkdownLink } from './MarkdownLink';

/**
 * Defines the elements a markdown block styles, and therefore the ones a caller may restyle.
 *
 * Sliced out of the renderer's own element map rather than written as a bare union, so a tag that
 * is not one of its keys fails here rather than at a call site that quietly overrides nothing.
 */
export type MarkdownElement = Extract<
  keyof Components,
  | 'a'
  | 'blockquote'
  | 'code'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'hr'
  | 'li'
  | 'ol'
  | 'p'
  | 'pre'
  | 'table'
  | 'tbody'
  | 'td'
  | 'th'
  | 'thead'
  | 'tr'
  | 'ul'
>;

/**
 * Defines the classes a caller adds to the elements inside a markdown block.
 *
 * The elements are generated from the source string when the block renders, so a caller has no
 * element of its own to place and neither a variant nor a slot can reach them, so this is the only
 * form in which the interior can be addressed at all. Each entry merges after the block's own
 * classes, so a caller states the one thing that differs rather than restating the step it sits on.
 *
 * An entry written inline is a new object on every render, which rebuilds the element map and
 * re-renders the document with it. Declare one at module scope, where static styling belongs.
 */
export type MarkdownOverrides = Partial<Record<MarkdownElement, string>>;

const NoMarkdownOverrides: MarkdownOverrides = {};

const ParagraphClasses = cn(
  'my-3',
  '@min-markdown/markdown:my-4',
  '@min-markdown-wide/markdown:my-5',
);

const ListClasses = cn(
  'my-3 space-y-1 pl-5 text-foreground',
  '@min-markdown/markdown:my-4 @min-markdown/markdown:pl-6',
  '@min-markdown-wide/markdown:my-5 @min-markdown-wide/markdown:pl-7',
);

const RuleClasses = cn(
  'my-6 border-border',
  '@min-markdown/markdown:my-8',
  '@min-markdown-wide/markdown:my-10',
);

const PreClasses = cn(
  'my-3 overflow-x-auto rounded-md border border-border/60 bg-surface-raised-inset p-3 text-xs',
  '@min-markdown/markdown:my-4 @min-markdown/markdown:p-4',
  '@min-markdown-wide/markdown:my-5 @min-markdown-wide/markdown:p-5',
  '@min-markdown-wide/markdown:text-sm',
);

const TableClasses = cn(
  'my-3 w-full border-collapse border border-border text-xs text-foreground',
  '@min-markdown/markdown:my-4',
  '@min-markdown-wide/markdown:my-5 @min-markdown-wide/markdown:text-sm',
);

const CellClasses = cn(
  'border border-border px-2 py-1.5',
  '@min-markdown/markdown:px-3 @min-markdown/markdown:py-2',
  '@min-markdown-wide/markdown:px-4 @min-markdown-wide/markdown:py-2.5',
);

const buildMarkdownComponents = (overrides: MarkdownOverrides): Components => ({
  a: ({ className, node, ...props }) => (
    <MarkdownLink {...props} className={cn(className, overrides.a)} />
  ),
  blockquote: ({ className, node, ...props }) => (
    <MarkdownBlockQuote {...props} className={cn(className, overrides.blockquote)} />
  ),
  code: ({ className, node, ...props }) => (
    <MarkdownCode {...props} className={cn(className, overrides.code)} />
  ),
  h1: ({ className, node, ...props }) => (
    <MarkdownHeading {...props} className={cn(className, overrides.h1)} order={1} />
  ),
  h2: ({ className, node, ...props }) => (
    <MarkdownHeading {...props} className={cn(className, overrides.h2)} order={2} />
  ),
  h3: ({ className, node, ...props }) => (
    <MarkdownHeading {...props} className={cn(className, overrides.h3)} order={3} />
  ),
  h4: ({ className, node, ...props }) => (
    <MarkdownHeading {...props} className={cn(className, overrides.h4)} order={4} />
  ),
  hr: ({ className, node, ...props }) => (
    <hr {...props} className={cn(RuleClasses, className, overrides.hr)} />
  ),
  li: ({ className, node, ...props }) => <li {...props} className={cn(className, overrides.li)} />,
  ol: ({ className, node, ...props }) => (
    <ol {...props} className={cn(ListClasses, 'list-decimal', className, overrides.ol)} />
  ),
  p: ({ className, node, ...props }) => (
    <p {...props} className={cn(ParagraphClasses, 'text-foreground', className, overrides.p)} />
  ),
  pre: ({ className, node, ...props }) => (
    <pre {...props} className={cn(PreClasses, className, overrides.pre)} />
  ),
  table: ({ className, node, ...props }) => (
    <table {...props} className={cn(TableClasses, className, overrides.table)} />
  ),
  tbody: ({ className, node, ...props }) => (
    <tbody {...props} className={cn(className, overrides.tbody)} />
  ),
  td: ({ className, node, ...props }) => (
    <td {...props} className={cn(CellClasses, 'align-top', className, overrides.td)} />
  ),
  th: ({ className, node, ...props }) => (
    <th
      {...props}
      className={cn(CellClasses, 'text-left font-semibold', className, overrides.th)}
    />
  ),
  thead: ({ className, node, ...props }) => (
    <thead {...props} className={cn('bg-muted/50', className, overrides.thead)} />
  ),
  tr: ({ className, node, ...props }) => <tr {...props} className={cn(className, overrides.tr)} />,
  ul: ({ className, node, ...props }) => (
    <ul {...props} className={cn(ListClasses, 'list-disc', className, overrides.ul)} />
  ),
});

export interface MarkdownProps extends Omit<ComponentProps<'div'>, 'children'> {
  readonly children: string;
  /**
   * The text rendered in place of the markdown when the source is empty or holds only whitespace.
   *
   * @default 'No content.'
   */
  readonly emptyFallback?: string;
  /**
   * The classes merged onto the elements inside the block, by tag.
   *
   * @default no overrides
   */
  readonly overrides?: MarkdownOverrides;
}

/**
 * Renders a markdown source string at the density of the column it is read in.
 *
 * Margins and table padding step at two stops and the type at the wider of them alone, against a
 * container the surface declares, named `markdown`.
 *
 * The block declares no container of its own: the nearest ancestor carrying a name wins, so a root
 * that always declared one would put every surface's stop out of reach.
 *
 * White space is reset because no ancestor's mode is right for rendered markdown: under `pre-line`,
 * which a chat bubble sets for its plain-text turns, every newline in the source would become a
 * visible break.
 *
 * Embedded HTML is never interpreted: the plugin list carries no `rehype-raw`, so a tag in the
 * source survives as inert text. The sources rendered here include a model's own output, which is
 * not content this product wrote.
 */
export const Markdown: FC<MarkdownProps> = ({
  children,
  className,
  emptyFallback = 'No content.',
  overrides = NoMarkdownOverrides,
  ...props
}) => {
  const components = useMemo(() => buildMarkdownComponents(overrides), [overrides]);
  return (
    <div
      {...props}
      className={cn(
        'wrap-break-word whitespace-normal text-sm text-foreground',
        '[&_>*:first-child]:mt-0 [&_>*:last-child]:mb-0',
        '@min-markdown-wide/markdown:text-base',
        className,
      )}
    >
      {children.trim() === '' ? (
        <p className='text-muted-foreground'>{emptyFallback}</p>
      ) : (
        <ReactMarkdown components={components} remarkPlugins={[remarkGfm]}>
          {children}
        </ReactMarkdown>
      )}
    </div>
  );
};
