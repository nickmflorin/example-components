import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Skeleton } from '../../../src/shadcn/skeleton';

describe('Skeleton', () => {
  it('renders with data-slot and merges className', () => {
    render(<Skeleton className='custom-class' data-testid='skeleton' />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toHaveAttribute('data-slot', 'skeleton');
    expect(skeleton).toHaveClass('custom-class');
    expect(skeleton).toHaveClass('animate-pulse');
  });

  it('passes through other props', () => {
    render(<Skeleton data-testid='skeleton-test' />);
    expect(screen.getByTestId('skeleton-test')).toBeInTheDocument();
  });
});
