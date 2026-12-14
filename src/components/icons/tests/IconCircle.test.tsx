import { render, screen } from '@testing-library/react';
import { Plug } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import type { Status } from '../../../appearance/enums';

import { IconCircle } from '../IconCircle';

describe('IconCircle', () => {
  it.each<[`${Status}`, string]>([
    ['empty', 'bg-empty-subtle'],
    ['error', 'bg-error-subtle'],
    ['info', 'bg-info-subtle'],
    ['success', 'bg-success-subtle'],
    ['warning', 'bg-warning-subtle'],
  ])('wears the %s tint', (status, tint) => {
    render(<IconCircle data-testid='circle' status={status} />);
    expect(screen.getByTestId('circle')).toHaveClass(tint);
  });

  it('wears the neutral tint with no status', () => {
    render(<IconCircle data-testid='circle' />);
    expect(screen.getByTestId('circle')).toHaveClass('bg-muted', 'text-muted-foreground');
  });

  it('stays a circle at its default height and sizes the icon inside it by its own size', () => {
    render(
      <IconCircle data-testid='circle'>
        <Plug />
      </IconCircle>,
    );
    const circle = screen.getByTestId('circle');
    expect(circle).toHaveClass('h-7', 'w-auto', 'aspect-square', '[&>svg]:size-[56cqmin]');
    expect(circle).toContainHTML('lucide-plug');
  });

  it('is hidden from assistive technology unless the caller says otherwise', () => {
    render(
      <>
        <IconCircle data-testid='decorative' />
        <IconCircle aria-hidden={false} aria-label='Connected' role='img' />
      </>,
    );
    expect(screen.getByTestId('decorative')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('img', { name: 'Connected' })).toBeInTheDocument();
  });

  it('merges the caller class onto its root', () => {
    render(<IconCircle className='h-12' data-testid='circle' />);
    const circle = screen.getByTestId('circle');
    expect(circle).toHaveClass('h-12', 'rounded-full');
    expect(circle).not.toHaveClass('h-7');
  });
});
