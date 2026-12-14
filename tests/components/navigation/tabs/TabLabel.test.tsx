import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TabLabel } from '../../../../src/components/navigation/tabs/TabLabel';

describe('TabLabel', () => {
  it('sets its text at the one tab size, weight and line height', () => {
    render(<TabLabel>Overview</TabLabel>);
    expect(screen.getByText('Overview')).toHaveClass(
      'inline-flex',
      'items-center',
      'gap-1.5',
      'text-[13px]',
      'leading-5',
      'font-semibold',
    );
  });

  it('merges a caller class with its own', () => {
    render(<TabLabel className='grid'>Overview</TabLabel>);
    expect(screen.getByText('Overview')).toHaveClass('grid', 'text-[13px]');
  });

  it('passes attributes through to the span', () => {
    render(<TabLabel aria-hidden>Overview</TabLabel>);
    expect(screen.getByText('Overview')).toHaveAttribute('aria-hidden', 'true');
  });
});
