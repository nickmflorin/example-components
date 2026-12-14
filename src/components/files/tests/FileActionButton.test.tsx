import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { FileActionButtonProps } from '../FileActionButton';

import { FileActionButton } from '../FileActionButton';

describe('FileActionButton', () => {
  it.each<[string, FileActionButtonProps['color'], string]>([
    ['the primary tint where the caller names no color', undefined, 'hover:bg-primary/12'],
    ['the primary tint it is given', 'primary', 'hover:bg-primary/12'],
    ['the danger tint it is given', 'danger', 'hover:bg-destructive/12'],
  ])('takes %s on hover', (_label, color, expected) => {
    render(<FileActionButton aria-label='Dismiss' color={color} />);
    expect(screen.getByRole('button')).toHaveClass(expected);
  });

  it('measures what a library row measures where the caller names no size', () => {
    render(<FileActionButton aria-label='Dismiss' />);
    expect(screen.getByRole('button')).toHaveClass('size-6.5');
  });

  it('leaves the dimension to the size variant the caller named', () => {
    render(<FileActionButton aria-label='Dismiss' size='icon-lg' />);
    const button = screen.getByRole('button');
    expect(button).not.toHaveClass('size-6.5');
    expect(button).toHaveAttribute('data-size', 'icon-lg');
  });

  it('sits idle rather than reading as a toolbar beside the filename', () => {
    render(<FileActionButton aria-label='Dismiss' />);
    expect(screen.getByRole('button')).toHaveClass('text-muted-foreground/60');
  });

  it('merges the class it is given, so the caller wins the conflict', () => {
    render(<FileActionButton aria-label='Dismiss' className='rounded-full' />);
    expect(screen.getByRole('button')).toHaveClass('rounded-full');
  });
});
