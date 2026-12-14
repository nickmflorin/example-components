import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { Slider } from '../../../src/shadcn/slider';

describe('Slider', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders a single thumb for a controlled value', () => {
    render(<Slider max={2} min={0.25} step={0.05} value={[1]} />);
    const thumbs = screen.getAllByRole('slider');
    expect(thumbs).toHaveLength(1);
    expect(thumbs[0]).toHaveAttribute('aria-valuenow', '1');
  });

  it('renders from a defaultValue (uncontrolled)', () => {
    render(<Slider data-testid='slider' defaultValue={[0.5]} max={2} min={0.25} />);
    expect(screen.getByTestId('slider')).toHaveAttribute('data-slot', 'slider');
    expect(screen.getAllByRole('slider')).toHaveLength(1);
  });

  it('renders with the [min, max] fallback when neither value nor defaultValue is given', () => {
    render(<Slider data-testid='slider' max={2} min={0.25} />);
    expect(screen.getByTestId('slider')).toHaveAttribute('data-slot', 'slider');
    expect(screen.getAllByRole('slider').length).toBeGreaterThanOrEqual(1);
  });

  it('merges a custom className', () => {
    render(<Slider className='my-slider' data-testid='slider' value={[1]} />);
    expect(screen.getByTestId('slider')).toHaveClass('my-slider');
  });

  it('gives its single thumb the accessible name, since that is where role="slider" lives', () => {
    render(<Slider aria-label='Volume' value={[1]} />);
    expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument();
  });

  it('does not force one label onto every thumb of a range slider', () => {
    render(<Slider aria-label='Range' value={[0.5, 1.5]} />);
    for (const thumb of screen.getAllByRole('slider')) {
      expect(thumb).not.toHaveAttribute('aria-label', 'Range');
    }
  });
});
