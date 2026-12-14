import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StripShell } from '../../../src/components/strips/StripShell';

describe('StripShell', () => {
  it('draws the raised, rounded, bordered shell segments and tabs share', () => {
    render(<StripShell data-testid='shell' />);
    expect(screen.getByTestId('shell')).toHaveAttribute('data-slot', 'strip-shell');
    expect(screen.getByTestId('shell')).toHaveClass(
      'gap-0.5',
      'rounded-[10px]',
      'border',
      'p-1',
      'border-surface-raised-border',
      'bg-surface-raised',
    );
  });

  it('lets a caller override the gap and add its own classes', () => {
    render(<StripShell className='gap-[5px] mt-6' data-testid='shell' />);
    expect(screen.getByTestId('shell')).toHaveClass('gap-[5px]', 'mt-6');
    expect(screen.getByTestId('shell')).not.toHaveClass('gap-0.5');
  });

  it('passes its children and attributes through to the div', () => {
    render(
      <StripShell aria-label='Sections' role='group'>
        <span>Inside</span>
      </StripShell>,
    );
    expect(screen.getByRole('group', { name: 'Sections' })).toHaveTextContent('Inside');
  });
});
