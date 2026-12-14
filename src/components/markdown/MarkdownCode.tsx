import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

const FencedCodeClassPrefix = 'language-';

const InlineCodeClasses = cn(
  'rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground',
  '@min-markdown/markdown:px-1.5',
  '@min-markdown-wide/markdown:text-sm',
);

export const MarkdownCode: FC<ComponentProps<'code'>> = ({ children, className, ...props }) => {
  const isFenced = className?.includes(FencedCodeClassPrefix) ?? false;
  return (
    <code
      {...props}
      className={cn(isFenced ? 'font-mono leading-relaxed' : InlineCodeClasses, className)}
    >
      {children}
    </code>
  );
};
