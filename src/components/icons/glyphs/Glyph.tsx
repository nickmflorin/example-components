import type { ComponentProps, FC } from 'react';

import { cn } from '../../../lib';

export type GlyphProps = ComponentProps<'span'>;

export const Glyph: FC<GlyphProps> = ({ className, ...props }) => (
  <span
    {...props}
    aria-hidden
    className={cn('relative inline-block size-[1em] flex-none', className)}
  />
);
