import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ChevronIcon } from '../ChevronIcon';

describe('ChevronIcon', () => {
  it.each<[string, boolean]>([
    ['points up while it is open', true],
    ['points down while it is closed', false],
  ])('%s', (_label, isOpen) => {
    render(<ChevronIcon data-testid='chevron' isOpen={isOpen} />);
    expect(screen.getByTestId('chevron').classList.contains('rotate-180')).toBe(isOpen);
  });

  it('turns with an open ancestor when nothing says whether it is open', () => {
    render(<ChevronIcon data-testid='chevron' />);
    const chevron = screen.getByTestId('chevron');
    expect(chevron).toHaveClass('[[data-state=open]_&]:rotate-180');
    expect(chevron).not.toHaveClass('rotate-180');
  });

  it('merges className and marks its slot', () => {
    render(<ChevronIcon className='ml-auto' data-testid='chevron' />);
    expect(screen.getByTestId('chevron')).toHaveClass('ml-auto');
    expect(screen.getByTestId('chevron')).toHaveAttribute('data-slot', 'chevron-icon');
  });
});
