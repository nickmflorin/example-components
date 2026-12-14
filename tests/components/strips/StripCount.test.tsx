import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StripCount } from '../../../src/components/strips/StripCount';

describe('StripCount', () => {
  it.each<[string, boolean | undefined, boolean]>([
    ['takes the width of its digits by default', undefined, false],
    ['takes the width of its digits when asked to', false, false],
    ['holds the width of two figures when stabilized', true, true],
  ])('%s', (_label, isWidthStabilizationEnabled, isStabilized) => {
    render(
      <StripCount
        count={7}
        data-testid='count'
        isWidthStabilizationEnabled={isWidthStabilizationEnabled}
      />,
    );
    const count = screen.getByTestId('count');
    expect(count).toHaveTextContent('7');
    expect(count.classList.contains('grid')).toBe(isStabilized);
  });

  it('merges className', () => {
    render(<StripCount className='text-xs' count={3} data-testid='count' />);
    expect(screen.getByTestId('count')).toHaveClass('text-xs', 'tabular-nums');
  });
});
