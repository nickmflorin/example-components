import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FrostedSurface } from '../FrostedSurface';

describe('FrostedSurface', () => {
  it('renders a div carrying the material', () => {
    expect.hasAssertions();
    render(<FrostedSurface data-testid='surface' />);
    const surface = screen.getByTestId('surface');
    expect(surface.tagName).toBe('DIV');
    expect(surface).toHaveClass('backdrop-blur-[14px]');
    expect(surface).toHaveAttribute('data-slot', 'frosted-surface');
  });

  it('merges a caller class without dropping the material', () => {
    expect.hasAssertions();
    render(<FrostedSurface className='rounded-xl border-2' data-testid='surface' />);
    const surface = screen.getByTestId('surface');
    expect(surface).toHaveClass('rounded-xl');
    expect(surface).toHaveClass('border-2');
    expect(surface).toHaveClass('backdrop-saturate-150');
  });

  it('applies the material to the child rather than a div of its own when asChild is set', () => {
    expect.hasAssertions();
    render(
      <FrostedSurface asChild>
        <section aria-label='Panel' data-testid='surface' />
      </FrostedSurface>,
    );
    const surface = screen.getByTestId('surface');
    expect(surface.tagName).toBe('SECTION');
    expect(surface).toHaveClass('backdrop-blur-[14px]');
  });
});
