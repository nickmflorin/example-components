import { render, screen } from '@testing-library/react';
import { Check } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import * as Icons from '@/components/icons';
import { BrandIcon } from '@/components/icons';

import { IconSizeClasses } from '../../../src/appearance/sizes';

const {
  BlinkDot,
  ChevronIcon,
  CometGlyph,
  EqualizerGlyph,
  Glyph,
  Icon,
  InhaleGlyph,
  MessageSquarePlay,
  RingGlyph,
  ...BrandMarkExports
} = Icons;

const BrandMarks = Object.entries(BrandMarkExports);

describe('icons barrel', () => {
  it('exports at least the known brand marks', () => {
    expect(BrandMarks.length).toBeGreaterThan(0);
  });

  it.each(BrandMarks)('%s renders an <svg>', (_name, Mark) => {
    render(<Mark data-testid='mark' />);
    expect(screen.getByTestId('mark')).toBeInstanceOf(SVGSVGElement);
  });

  it.each([
    ['BlinkDot', BlinkDot],
    ['CometGlyph', CometGlyph],
    ['EqualizerGlyph', EqualizerGlyph],
    ['Glyph', Glyph],
    ['InhaleGlyph', InhaleGlyph],
    ['RingGlyph', RingGlyph],
  ])('%s renders a decorative <span>, not an <svg>', (_name, Component) => {
    render(<Component data-testid='glyph' />);
    const glyph = screen.getByTestId('glyph');
    expect(glyph).toBeInstanceOf(HTMLSpanElement);
    expect(glyph).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Icon isLoading', () => {
  it('renders a hidden spinner marked data-loading in place of the icon', () => {
    render(<Icon data-testid='icon' icon={Check} isLoading />);
    const spinner = screen.getByTestId('icon');
    expect(spinner).toBeInstanceOf(SVGSVGElement);
    expect(spinner).toHaveAttribute('data-loading', '');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).toHaveClass('animate-spin');
    expect(spinner).not.toHaveClass('lucide-check');
  });

  it('keeps the caller className and size on the spinner', () => {
    render(<Icon className='custom' data-testid='icon' icon={Check} isLoading size='lg' />);
    expect(screen.getByTestId('icon')).toHaveClass('custom', IconSizeClasses.lg, 'animate-spin');
  });

  it('renders the icon, with no data-loading, when isLoading is false', () => {
    render(<Icon className='custom' data-testid='icon' icon={Check} isLoading={false} size='sm' />);
    const icon = screen.getByTestId('icon');
    expect(icon).toHaveClass('lucide-check', 'custom', IconSizeClasses.sm);
    expect(icon).not.toHaveAttribute('data-loading');
  });
});

describe('BrandIcon', () => {
  it('is decorative, as a 24x24 square, when no aria-label is given', () => {
    render(<BrandIcon data-testid='mark' />);
    const svg = screen.getByTestId('mark');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
    expect(svg).toHaveAttribute('width', '24');
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
  });

  it('is a labelled image when an aria-label is given', () => {
    render(<BrandIcon aria-label='Brand mark' />);
    const svg = screen.getByRole('img', { name: 'Brand mark' });
    expect(svg).toHaveAttribute('aria-label', 'Brand mark');
    expect(svg).not.toHaveAttribute('aria-hidden');
  });

  it('honours explicit size, viewBox, and className', () => {
    render(<BrandIcon className='custom-class' data-testid='mark' size={32} viewBox='0 0 10 10' />);
    const svg = screen.getByTestId('mark');
    expect(svg).toHaveAttribute('width', '32');
    expect(svg).toHaveAttribute('height', '32');
    expect(svg).toHaveAttribute('viewBox', '0 0 10 10');
    expect(svg).toHaveClass('custom-class');
  });

  it('scales the width by the viewBox ratio, so size keeps meaning the height', () => {
    render(<BrandIcon data-testid='mark' size={24} viewBox='0 0 48 24' />);
    const svg = screen.getByTestId('mark');
    expect(svg).toHaveAttribute('height', '24');
    expect(svg).toHaveAttribute('width', '48');
  });

  it('rounds the scaled width to two decimal places', () => {
    render(<BrandIcon data-testid='mark' size={24} viewBox='0 0 758.03006 104.2001' />);
    expect(screen.getByTestId('mark')).toHaveAttribute('width', '174.59');
  });

  it.each<[string, string]>([
    ['missing its width bound', '0 0'],
    ['missing its height bound', '0 0 48'],
    ['carrying a non-numeric width bound', '0 0 abc 24'],
    ['carrying a non-numeric height bound', '0 0 48 abc'],
    ['carrying a zero width bound', '0 0 0 24'],
    ['carrying a zero height bound', '0 0 48 0'],
  ])('passes a numeric size through unscaled for a viewBox %s', (_label, viewBox) => {
    render(<BrandIcon data-testid='mark' size={24} viewBox={viewBox} />);
    expect(screen.getByTestId('mark')).toHaveAttribute('width', '24');
  });

  it('passes a string size through unscaled, whatever the viewBox ratio', () => {
    render(<BrandIcon data-testid='mark' size='2rem' viewBox='0 0 48 24' />);
    const svg = screen.getByTestId('mark');
    expect(svg).toHaveAttribute('height', '2rem');
    expect(svg).toHaveAttribute('width', '2rem');
  });
});
