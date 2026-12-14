import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

const MarkdownBlockQuoteClasses = cn(
  'my-3 border-l-2 pl-3',
  '@min-markdown/markdown:my-4 @min-markdown/markdown:border-l-4 @min-markdown/markdown:pl-4',
  '@min-markdown-wide/markdown:my-5 @min-markdown-wide/markdown:pl-5',
);

export const MarkdownBlockQuote: FC<ComponentProps<'blockquote'>> = ({ className, ...props }) => (
  <blockquote
    {...props}
    className={cn(
      'border-primary/40 italic text-muted-foreground',
      MarkdownBlockQuoteClasses,
      className,
    )}
  />
);
