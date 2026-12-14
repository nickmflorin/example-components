import type { ComponentProps } from 'react';

import { cn } from '../lib';

/**
 * Defines the attributes every search-typed input carries unless a caller overrides them.
 *
 * Queries are full of proper nouns, so browser spellcheck (and the Grammarly-style overlays keyed
 * off it) only produces red squiggles and, on dark themes, illegible repaints. Autocorrect and
 * autocapitalize would rewrite the query on mobile.
 */
const SearchTypeDefaults = {
  autoCapitalize: 'none',
  autoCorrect: 'off',
  'data-gramm': 'false',
  spellCheck: false,
} satisfies ComponentProps<'input'> & Record<'data-gramm', string>;

const Input = ({ className, type, ...props }: ComponentProps<'input'>) => (
  <input
    type={type}
    {...(type === 'search' ? SearchTypeDefaults : undefined)}
    className={cn(
      'w-full min-w-0 px-3 py-1',
      'selection:bg-primary selection:text-primary-foreground',
      'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium',
      'file:text-foreground placeholder:text-muted-foreground',
      'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    data-slot='input'
    {...props}
  />
);

export { Input };
