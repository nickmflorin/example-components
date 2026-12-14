import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Separator } from '../../../src/shadcn/separator';

describe('Separator', () => {
  it('renders with data-slot="separator"', () => {
    render(<Separator data-testid='separator' />);
    expect(screen.getByTestId('separator')).toHaveAttribute('data-slot', 'separator');
  });

  it('defaults to horizontal orientation', () => {
    render(<Separator data-testid='separator' />);
    expect(screen.getByTestId('separator')).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('accepts vertical orientation', () => {
    render(<Separator data-testid='separator' orientation='vertical' />);
    expect(screen.getByTestId('separator')).toHaveAttribute('data-orientation', 'vertical');
  });

  it('is decorative by default', () => {
    render(<Separator data-testid='separator' />);
    expect(screen.getByTestId('separator')).not.toHaveAttribute('role', 'separator');
  });

  it('has role="separator" when decorative is false', () => {
    render(<Separator data-testid='separator' decorative={false} />);
    expect(screen.getByTestId('separator')).toHaveAttribute('role', 'separator');
  });

  it('applies additional className', () => {
    render(<Separator className='my-sep' data-testid='separator' />);
    expect(screen.getByTestId('separator')).toHaveClass('my-sep');
  });

  it('forwards aria-orientation when decorative is false + vertical', () => {
    render(<Separator data-testid='separator' decorative={false} orientation='vertical' />);
    expect(screen.getByTestId('separator')).toHaveAttribute('aria-orientation', 'vertical');
  });
});
