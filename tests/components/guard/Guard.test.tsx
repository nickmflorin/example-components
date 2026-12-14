import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Guard } from '@/components/guard/Guard';

describe('Guard', () => {
  it.each<[string, boolean, string, string]>([
    ['children while visible', true, 'Shown', 'Hidden'],
    ['fallback while hidden', false, 'Hidden', 'Shown'],
  ])('renders its %s', (_label, isVisible, shown, hidden) => {
    render(
      <Guard fallback='Hidden' isVisible={isVisible}>
        Shown
      </Guard>,
    );
    expect(screen.getByText(shown)).toBeInTheDocument();
    expect(screen.queryByText(hidden)).toBeNull();
  });

  it('renders nothing while hidden with no fallback', () => {
    render(
      <Guard isVisible={false}>
        <span data-testid='children'>Shown</span>
      </Guard>,
    );
    expect(screen.queryByTestId('children')).toBeNull();
  });
});
