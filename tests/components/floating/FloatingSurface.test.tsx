import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FloatingSurface } from '../../../src/components/floating/FloatingSurface';

describe('FloatingSurface', () => {
  it('renders its children, header and footer', () => {
    render(
      <FloatingSurface footer={<span>Foot</span>} header={<span>Head</span>}>
        Body
      </FloatingSurface>,
    );
    expect(screen.getByText('Head')).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByText('Foot')).toBeInTheDocument();
  });

  it('takes the trigger width when no width is given', () => {
    render(<FloatingSurface data-testid='surface'>Body</FloatingSurface>);
    expect(screen.getByTestId('surface')).toHaveClass('w-(--anchor-width)');
  });

  it.each<[string, 'content' | 'lg' | 'md' | 'sm' | 'trigger', string]>([
    ['content', 'content', 'w-max'],
    ['a large fixed width', 'lg', 'w-96'],
    ['a medium fixed width', 'md', 'w-72'],
    ['a small fixed width', 'sm', 'w-56'],
    ['the trigger width', 'trigger', 'w-(--anchor-width)'],
  ])('applies %s', (_label, width, widthClass) => {
    render(
      <FloatingSurface data-testid='surface' width={width}>
        Body
      </FloatingSurface>,
    );
    expect(screen.getByTestId('surface')).toHaveClass(widthClass);
  });

  it('does not carry the trigger width class when sized to its content', () => {
    render(
      <FloatingSurface data-testid='surface' width='content'>
        Body
      </FloatingSurface>,
    );
    expect(screen.getByTestId('surface')).not.toHaveClass('w-(--anchor-width)');
  });

  it('renders a pixel width as an inline style with no width class', () => {
    render(
      <FloatingSurface data-testid='surface' width={250}>
        Body
      </FloatingSurface>,
    );
    expect(screen.getByTestId('surface')).toHaveStyle({ width: '250px' });
    expect(screen.getByTestId('surface')).not.toHaveClass('w-(--anchor-width)');
  });

  it('keeps a caller style ahead of a pixel width', () => {
    render(
      <FloatingSurface data-testid='surface' style={{ width: 300 }} width={250}>
        Body
      </FloatingSurface>,
    );
    expect(screen.getByTestId('surface')).toHaveStyle({ width: '300px' });
  });

  it('keeps a caller className beside its own classes', () => {
    render(
      <FloatingSurface className='custom-surface' data-testid='surface'>
        Body
      </FloatingSurface>,
    );
    expect(screen.getByTestId('surface')).toHaveClass('custom-surface', 'w-(--anchor-width)');
  });
});
