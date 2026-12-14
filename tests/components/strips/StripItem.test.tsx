import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StripItem } from '../../../src/components/strips/StripItem';

describe('StripItem', () => {
  it('renders the element it is given, not a wrapper around it', () => {
    render(
      <StripItem state='idle'>
        <button type='button'>Overview</button>
      </StripItem>,
    );
    expect(screen.getByRole('button', { name: 'Overview' })).toBeInTheDocument();
  });

  it('merges its classes with the ones the element already carries', () => {
    render(
      <StripItem className='extra' state='idle'>
        <button className='own' type='button'>
          Overview
        </button>
      </StripItem>,
    );
    expect(screen.getByRole('button')).toHaveClass('own', 'extra');
  });

  it('mutes an idle item and lifts it on hover', () => {
    render(
      <StripItem state='idle'>
        <button type='button'>Overview</button>
      </StripItem>,
    );
    expect(screen.getByRole('button')).toHaveClass(
      'text-muted-foreground',
      'hover:bg-surface-raised-border/50',
      'hover:text-foreground',
      'border-transparent',
    );
    expect(screen.getByRole('button')).not.toHaveClass('bg-surface-raised-border');
  });

  it('fills a selected item and sets its text in the foreground color', () => {
    render(
      <StripItem state='selected'>
        <button type='button'>Overview</button>
      </StripItem>,
    );
    expect(screen.getByRole('button')).toHaveClass('text-foreground', 'bg-surface-raised-border');
  });

  it('dims a withheld item further than an idle one, with no fill and no hover lift', () => {
    render(
      <StripItem state='withheld'>
        <button type='button'>Overview</button>
      </StripItem>,
    );
    expect(screen.getByRole('button')).toHaveClass(
      'text-muted-foreground/50',
      'border-transparent',
    );
    expect(screen.getByRole('button')).not.toHaveClass('bg-surface-raised-border');
    expect(screen.getByRole('button').className).not.toContain('hover:');
  });

  it.each<[string, boolean | undefined, string, string]>([
    ['by default', undefined, 'border-transparent', 'border-primary'],
    ['when it is not outlined', false, 'border-transparent', 'border-primary'],
    ['when it is outlined', true, 'border-primary', 'border-transparent'],
  ])('gives a selected item its edge %s', (_case, isOutlined, worn, absent) => {
    render(
      <StripItem isOutlined={isOutlined} state='selected'>
        <button type='button'>Overview</button>
      </StripItem>,
    );
    expect(screen.getByRole('button')).toHaveClass(worn);
    expect(screen.getByRole('button')).not.toHaveClass(absent);
  });

  it('keeps an idle item clear of the gold edge even when outlined', () => {
    render(
      <StripItem isOutlined state='idle'>
        <button type='button'>Overview</button>
      </StripItem>,
    );
    expect(screen.getByRole('button')).toHaveClass('border-transparent');
    expect(screen.getByRole('button')).not.toHaveClass('border-primary');
  });

  it('paints no fill and no edge of its own while its surface is drawn elsewhere', () => {
    render(
      <StripItem isOutlined isSurfaceDrawn={false} state='selected'>
        <button type='button'>Overview</button>
      </StripItem>,
    );
    expect(screen.getByRole('button')).toHaveClass('text-foreground', 'border-transparent');
    expect(screen.getByRole('button')).not.toHaveClass('bg-surface-raised-border');
    expect(screen.getByRole('button')).not.toHaveClass('border-primary');
  });
});
