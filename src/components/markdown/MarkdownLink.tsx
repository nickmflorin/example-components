import type { ComponentProps, FC } from 'react';

import { cn } from '../../lib';

/**
 * Renders a link inside a markdown block.
 *
 * The destination is whatever an author wrote, which on the surfaces this renders (an item's
 * answer, a shared transcript, a dashboard article) is not content the product wrote or vetted.
 * The attributes `target` and `rel` therefore sit after the spread rather than before it: they are
 * what keeps an opened page from reaching back through `window.opener`, so they are not a caller's
 * to override.
 */
export const MarkdownLink: FC<ComponentProps<'a'>> = ({ children, className, ...props }) => (
  <a
    {...props}
    className={cn('text-primary underline underline-offset-2 hover:no-underline', className)}
    rel='noopener noreferrer'
    target='_blank'
  >
    {children}
  </a>
);
