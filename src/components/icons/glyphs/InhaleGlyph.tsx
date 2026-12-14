import type { FC } from 'react';

import type { GlyphProps } from './Glyph';

import { cn } from '../../../lib';

import { Glyph } from './Glyph';

export type InhaleGlyphProps = GlyphProps;

/**
 * Renders two rings closing on a solid core, drawn in the current color.
 *
 * The timings, easing and ring offset of the animation are the values of the Claude Design
 * status-glyph handoff, so changing any of them departs from the design.
 */
export const InhaleGlyph: FC<InhaleGlyphProps> = props => (
  <Glyph {...props}>
    <span
      className={cn(
        'inhale-glyph-ring absolute inset-[0.04em] rounded-full',
        'border-[0.07em] border-current opacity-55',
      )}
      data-testid='inhale-glyph-ring'
    />
    <span
      className={cn(
        'inhale-glyph-ring absolute inset-[0.04em] rounded-full',
        'border-[0.07em] border-current opacity-55',
      )}
      data-testid='inhale-glyph-ring'
    />
    <span
      className='absolute inset-[0.38em] rounded-full bg-current'
      data-testid='inhale-glyph-core'
    />
  </Glyph>
);
