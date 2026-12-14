import type { FC } from 'react';

import type { GlyphProps } from './Glyph';

import { Glyph } from './Glyph';

export type CometGlyphProps = GlyphProps;

/**
 * Renders a rotating arc that fades along its length, drawn in the current color.
 *
 * The mask values and the rotation's timing are the values of the Claude Design status-glyph
 * handoff, so changing any of them departs from the design.
 */
export const CometGlyph: FC<CometGlyphProps> = props => (
  <Glyph {...props}>
    <span
      className='comet-glyph-arc absolute inset-[0.1em] rounded-full'
      data-testid='comet-glyph-arc'
    />
  </Glyph>
);
