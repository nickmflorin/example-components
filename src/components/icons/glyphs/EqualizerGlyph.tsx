import type { FC } from 'react';

import type { GlyphProps } from './Glyph';

import { Glyph } from './Glyph';

export interface EqualizerGlyphProps extends GlyphProps {
  readonly bars?: number;
}

const BarMotions = [
  { delay: '-0.2s', duration: '0.72s', scale: 0.5 },
  { delay: '-0.55s', duration: '0.94s', scale: 0.9 },
  { delay: '-0.1s', duration: '0.63s', scale: 0.65 },
  { delay: '-0.4s', duration: '0.85s', scale: 0.35 },
] as const;

/**
 * Renders a row of bars that rise and fall out of step, drawn in the current color.
 *
 * The bar presets and the animation's timing are the values of the Claude Design status-glyph
 * handoff, so changing any of them departs from the design.
 */
export const EqualizerGlyph: FC<EqualizerGlyphProps> = ({ bars = 4, ...props }) => (
  <Glyph {...props}>
    <span className='absolute inset-[0.1em] flex items-center justify-between'>
      {Array.from({ length: bars }, (_, index) => {
        const barMotion = BarMotions[index % BarMotions.length];
        const style = {
          '--glyph-bar-delay': barMotion.delay,
          '--glyph-bar-duration': barMotion.duration,
          '--glyph-bar-scale': barMotion.scale,
        };
        return (
          <span
            className='equalizer-glyph-bar h-full w-[0.14em] rounded-[0.07em] bg-current'
            data-testid='equalizer-glyph-bar'
            key={index}
            style={style}
          />
        );
      })}
    </span>
  </Glyph>
);
