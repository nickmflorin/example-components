import type { FC } from 'react';

import type { GlyphProps } from './Glyph';

import { Glyph } from './Glyph';

export type RingGlyphProps = GlyphProps;

/**
 * Renders a still dashed ring drawn in the current color.
 */
export const RingGlyph: FC<RingGlyphProps> = props => (
  <Glyph {...props}>
    <svg
      className='absolute inset-0 size-full overflow-visible'
      data-testid='ring-glyph-ring'
      viewBox='0 0 24 24'
    >
      <circle
        className='fill-none stroke-current'
        cx='12'
        cy='12'
        r='9.94'
        strokeDasharray='4.473 3.33'
        strokeDashoffset='2.237'
        strokeWidth='2.2'
      />
    </svg>
  </Glyph>
);
