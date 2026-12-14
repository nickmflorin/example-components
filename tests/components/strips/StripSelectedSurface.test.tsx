import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StripSelectedSurface } from '../../../src/components/strips/StripSelectedSurface';

const readSurface = (): HTMLElement => screen.getByTestId('surface');

describe('StripSelectedSurface', () => {
  it('is a decorative fill, hidden from assistive technology', () => {
    render(<StripSelectedSurface data-testid='surface' />);
    expect(readSurface()).toHaveAttribute('aria-hidden', 'true');
    expect(readSurface()).toHaveAttribute('data-slot', 'strip-selected-surface');
  });

  it('draws the selected fill with a clear edge by default', () => {
    render(<StripSelectedSurface data-testid='surface' />);
    expect(readSurface()).toHaveClass('bg-surface-raised-border', 'border-transparent');
    expect(readSurface()).not.toHaveClass('border-primary');
  });

  it('wears the gold edge when it is outlined', () => {
    render(<StripSelectedSurface data-testid='surface' isOutlined />);
    expect(readSurface()).toHaveClass('bg-surface-raised-border', 'border-primary');
  });

  it('merges the caller class and attributes', () => {
    render(
      <StripSelectedSurface
        className='absolute'
        data-strip-overflow-surface
        data-testid='surface'
      />,
    );
    expect(readSurface()).toHaveClass('absolute', 'bg-surface-raised-border');
    expect(readSurface()).toHaveAttribute('data-strip-overflow-surface');
  });
});
