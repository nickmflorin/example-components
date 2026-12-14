import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { IconSizeClasses } from '../../../src/appearance/sizes';
import { FallbackSpinner } from '../../../src/components/loading/FallbackSpinner';

describe('FallbackSpinner', () => {
  it('renders a hidden overlay span marked as the fallback-spinner slot', () => {
    render(<FallbackSpinner data-testid='overlay' />);
    const overlay = screen.getByTestId('overlay');
    expect(overlay).toBeInstanceOf(HTMLSpanElement);
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
    expect(overlay).toHaveAttribute('data-slot', 'fallback-spinner');
    expect(overlay).toHaveClass('absolute', 'inset-0', 'flex', 'items-center', 'justify-center');
  });

  it('merges the className beside the overlay classes', () => {
    render(<FallbackSpinner className='extra' data-testid='overlay' />);
    expect(screen.getByTestId('overlay')).toHaveClass('extra', 'absolute', 'inset-0');
  });

  it('nests a spinning svg inside the overlay', () => {
    render(<FallbackSpinner data-testid='overlay' />);
    expect(screen.getByTestId('overlay')).toContainHTML('<svg');
    expect(screen.getByTestId('overlay')).toContainHTML('animate-spin');
  });

  it('sizes the nested spinner from size and not from the text', () => {
    render(<FallbackSpinner data-testid='overlay' size='lg' />);
    const overlay = screen.getByTestId('overlay');
    expect(overlay).toContainHTML(IconSizeClasses.lg);
    expect(overlay).not.toContainHTML('size-[1em]');
  });

  it('sizes the nested spinner to the text when it has no size', () => {
    render(<FallbackSpinner data-testid='overlay' />);
    expect(screen.getByTestId('overlay')).toContainHTML('size-[1em]');
  });
});
