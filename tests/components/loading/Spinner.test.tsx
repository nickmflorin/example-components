import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { IconSize } from '../../../src/appearance/enums';
import { IconSizeClasses } from '../../../src/appearance/sizes';
import { Spinner } from '../../../src/components/loading/Spinner';

describe('Spinner', () => {
  it('renders a spinning svg hidden from assistive technology', () => {
    render(<Spinner data-testid='spinner' />);
    const spinner = screen.getByTestId('spinner');
    expect(spinner).toBeInstanceOf(SVGSVGElement);
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).toHaveClass('animate-spin');
  });

  it('applies no icon size class when no size is set', () => {
    render(<Spinner className='custom' data-testid='spinner' />);
    const spinner = screen.getByTestId('spinner');
    expect(spinner).toHaveClass('animate-spin', 'custom');
    expect(spinner.getAttribute('class')).not.toContain('size-icon-');
  });

  it.each(Object.values(IconSize))('applies the %s icon size class when size is set', size => {
    render(<Spinner className='custom' data-testid='spinner' size={size} />);
    expect(screen.getByTestId('spinner')).toHaveClass(
      'animate-spin',
      'custom',
      IconSizeClasses[size],
    );
  });

  it("keeps spinning over a caller's own animation class", () => {
    render(<Spinner className='animate-pulse' data-testid='spinner' />);
    expect(screen.getByTestId('spinner')).toHaveClass('animate-spin');
    expect(screen.getByTestId('spinner')).not.toHaveClass('animate-pulse');
  });

  it('passes other props to the svg', () => {
    render(<Spinner data-testid='spinner' strokeWidth={4} />);
    expect(screen.getByTestId('spinner')).toHaveAttribute('stroke-width', '4');
  });
});
