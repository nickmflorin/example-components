import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Sidebar } from '../../../../src/components/navigation/sidebar/Sidebar';

describe('Sidebar raised surface', () => {
  it('draws an inset rail as a raised surface in place of the four border and fill classes', () => {
    render(
      <Sidebar data-testid='rail' isInset>
        content
      </Sidebar>,
    );
    expect(screen.getByTestId('rail')).toHaveClass('raised-surface');
    expect(screen.getByTestId('rail')).not.toHaveClass('rounded-md');
    expect(screen.getByTestId('rail')).not.toHaveClass('border');
    expect(screen.getByTestId('rail')).not.toHaveClass('border-surface-raised-border');
    expect(screen.getByTestId('rail')).not.toHaveClass('bg-surface-raised');
  });

  it('draws a rail that is not inset with no raised surface', () => {
    render(
      <Sidebar data-testid='rail' isInset={false}>
        content
      </Sidebar>,
    );
    expect(screen.getByTestId('rail')).not.toHaveClass('raised-surface');
    expect(screen.getByTestId('rail')).not.toHaveClass('rounded-md');
    expect(screen.getByTestId('rail')).not.toHaveClass('border-surface-raised-border');
    expect(screen.getByTestId('rail')).not.toHaveClass('bg-surface-raised');
  });
});
