import type { ComponentProps, FC } from 'react';

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BlinkDot } from '../../../../src/components/icons/glyphs/BlinkDot';
import { CometGlyph } from '../../../../src/components/icons/glyphs/CometGlyph';
import { EqualizerGlyph } from '../../../../src/components/icons/glyphs/EqualizerGlyph';
import { Glyph } from '../../../../src/components/icons/glyphs/Glyph';
import { InhaleGlyph } from '../../../../src/components/icons/glyphs/InhaleGlyph';
import { RingGlyph } from '../../../../src/components/icons/glyphs/RingGlyph';

type SpanComponent = FC<ComponentProps<'span'>>;

describe('glyphs', () => {
  it.each<[string, SpanComponent]>([
    ['Glyph', Glyph],
    ['InhaleGlyph', InhaleGlyph],
    ['RingGlyph', RingGlyph],
    ['CometGlyph', CometGlyph],
    ['EqualizerGlyph', EqualizerGlyph],
    ['BlinkDot', BlinkDot],
  ])('renders %s hidden from assistive technology', (_label, Component) => {
    render(<Component data-testid='glyph' />);
    expect(screen.getByTestId('glyph')).toHaveAttribute('aria-hidden', 'true');
  });

  it('merges a caller className into the base glyph', () => {
    render(<Glyph className='text-red-500' data-testid='glyph' />);
    expect(screen.getByTestId('glyph')).toHaveClass('size-[1em]', 'text-red-500');
  });

  it.each<[string, SpanComponent, string, string]>([
    ['CometGlyph', CometGlyph, 'comet-glyph-arc', 'comet-glyph-arc'],
  ])('renders the %s inner element inside the glyph', (_label, Component, testId, innerClass) => {
    render(<Component data-testid='glyph' />);
    expect(within(screen.getByTestId('glyph')).getByTestId(testId)).toHaveClass(innerClass);
  });

  it('draws the InhaleGlyph as two closing rings around a solid core', () => {
    render(<InhaleGlyph data-testid='glyph' />);
    const glyph = within(screen.getByTestId('glyph'));
    expect(glyph.getAllByTestId('inhale-glyph-ring')).toHaveLength(2);
    expect(glyph.getByTestId('inhale-glyph-core')).toHaveClass('bg-current');
  });

  it('draws the RingGlyph ring as an svg circle stroked in the current color', () => {
    render(<RingGlyph data-testid='glyph' />);
    const ring = within(screen.getByTestId('glyph')).getByTestId('ring-glyph-ring');
    expect(ring.tagName.toLowerCase()).toBe('svg');
    expect(ring).toHaveClass('absolute', 'inset-0', 'size-full', 'overflow-visible');
    expect(ring).toHaveAttribute('viewBox', '0 0 24 24');
    expect(ring).not.toHaveClass('border-current');
    expect(ring).toContainHTML('<circle class="fill-none stroke-current"');
  });

  it('renders four equalizer bars by default', () => {
    render(<EqualizerGlyph />);
    expect(screen.getAllByTestId('equalizer-glyph-bar')).toHaveLength(4);
  });

  it.each<[string, number]>([
    ['five bars', 5],
    ['more bars than there are distinct motions', 7],
  ])('renders %s when asked for them', (_label, bars) => {
    render(<EqualizerGlyph bars={bars} />);
    expect(screen.getAllByTestId('equalizer-glyph-bar')).toHaveLength(bars);
  });

  it('carries the equalizer animation class on every bar', () => {
    render(<EqualizerGlyph bars={4} />);
    for (const bar of screen.getAllByTestId('equalizer-glyph-bar')) {
      expect(bar).toHaveClass('equalizer-glyph-bar');
    }
  });

  it('carries the blink animation class on BlinkDot itself', () => {
    render(<BlinkDot className='text-red-500' data-testid='dot' />);
    expect(screen.getByTestId('dot')).toHaveClass('blink-dot', 'text-red-500');
  });
});
