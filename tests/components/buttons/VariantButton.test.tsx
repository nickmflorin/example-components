import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { MockInstance } from 'vitest';

import type { SelectionSource } from '@/appearance/selection';
import type { VariantAxisProps } from '@/appearance/types';
import { VariantButton } from '@/components/buttons/VariantButton';
import { logger } from '@/logger/logger';

describe('VariantButton', () => {
  let warn: MockInstance<typeof logger.warn>;

  beforeEach(() => {
    warn = vi.spyOn(logger, 'warn').mockReturnValue(undefined);
  });

  afterEach(() => {
    warn.mockRestore();
  });

  it('falls back to the primary color and the solid variant', () => {
    render(<VariantButton>Save</VariantButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-color', 'primary');
    expect(button).toHaveAttribute('data-variant', 'solid');
  });

  it('writes the color and variant it is given', () => {
    render(
      <VariantButton color='success' variant='ghost'>
        Save
      </VariantButton>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-color', 'success');
    expect(button).toHaveAttribute('data-variant', 'ghost');
  });

  it('takes the medium weight and the square radius by default', () => {
    render(<VariantButton>Save</VariantButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('font-medium', 'rounded-md');
  });

  it('draws its focus ring in the role ring color', () => {
    render(<VariantButton>Save</VariantButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
      'focus-visible:ring-[color:var(--role-ring,' +
        'color-mix(in_oklab,var(--ring)_50%,transparent))]',
    );
  });

  it('lays its content out as a centered, non-shrinking inline flex row', () => {
    render(<VariantButton>Save</VariantButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
      'inline-flex',
      'shrink-0',
      'items-center',
      'justify-center',
    );
  });

  it('lets a caller class beat the default weight', () => {
    render(<VariantButton className='font-bold'>Save</VariantButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('font-bold');
    expect(button).not.toHaveClass('font-medium');
  });

  it('lets an explicit fontWeight and shape beat conflicting caller classes', () => {
    render(
      <VariantButton
        className='font-bold rounded-full'
        data-slot='ExplicitWinsButton'
        fontWeight='regular'
        shape='square'
      >
        Save
      </VariantButton>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('font-normal', 'rounded-md');
    expect(button).not.toHaveClass('font-bold');
    expect(button).not.toHaveClass('rounded-full');
  });

  it('reports a caller class an explicit axis value dropped, under the data-slot name', () => {
    render(
      <VariantButton className='rounded-full' data-slot='ReportsDropButton' shape='square'>
        Save
      </VariantButton>,
    );
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      '<ReportsDropButton> dropped "rounded-full" from className: ' +
        'the shape prop sets "rounded-md".',
    );
  });

  it('reports nothing when the caller class conflicts only with a default', () => {
    render(<VariantButton className='font-bold rounded-full'>Save</VariantButton>);
    expect(warn).not.toHaveBeenCalled();
  });

  it('gives an inline variant no weight and no shape class', () => {
    render(<VariantButton variant='inline'>Save</VariantButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-variant', 'inline');
    expect(button).not.toHaveClass('font-medium');
    expect(button).not.toHaveClass('rounded-md');
  });

  it('keeps a caller weight and shape class on an inline variant', () => {
    render(
      <VariantButton className='font-bold rounded-full' variant='inline'>
        Save
      </VariantButton>,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('font-bold', 'rounded-full');
  });

  it.each<[string, SelectionSource]>([
    ['isSelected true', { isSelected: true }],
    ['aria-pressed true', { 'aria-pressed': true }],
    ['aria-pressed "true"', { 'aria-pressed': 'true' }],
    ['aria-selected true', { 'aria-selected': true }],
    ['aria-selected "true"', { 'aria-selected': 'true' }],
    ['aria-expanded true', { 'aria-expanded': true }],
    ['aria-expanded "true"', { 'aria-expanded': 'true' }],
  ])('writes data-selected when %s', (_label, selection) => {
    render(<VariantButton {...selection}>Save</VariantButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-selected', '');
  });

  it.each<[string, SelectionSource]>([
    ['nothing is given', {}],
    ['isSelected is false', { isSelected: false }],
    ['aria-pressed is "false"', { 'aria-pressed': 'false' }],
    ['aria-selected is "false"', { 'aria-selected': 'false' }],
    ['aria-expanded is "false"', { 'aria-expanded': 'false' }],
  ])('writes no data-selected when %s', (_label, selection) => {
    render(<VariantButton {...selection}>Save</VariantButton>);
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('data-selected');
  });

  it('writes no ARIA state of its own', () => {
    render(<VariantButton isSelected>Save</VariantButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).not.toHaveAttribute('aria-pressed');
    expect(button).not.toHaveAttribute('aria-selected');
    expect(button).not.toHaveAttribute('aria-expanded');
  });

  it('passes a caller aria-pressed through as given', () => {
    render(<VariantButton aria-pressed='true'>Save</VariantButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('writes the hover and selected swaps when they are given', () => {
    render(
      <VariantButton
        hoverColor='success'
        hoverVariant='soft'
        selectedColor='neutral'
        selectedVariant='outlined'
      >
        Save
      </VariantButton>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-hover-color', 'success');
    expect(button).toHaveAttribute('data-hover-variant', 'soft');
    expect(button).toHaveAttribute('data-selected-color', 'neutral');
    expect(button).toHaveAttribute('data-selected-variant', 'outlined');
  });

  it('writes no hover or selected swap attribute when none is given', () => {
    render(<VariantButton>Save</VariantButton>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).not.toHaveAttribute('data-hover-color');
    expect(button).not.toHaveAttribute('data-hover-variant');
    expect(button).not.toHaveAttribute('data-selected-color');
    expect(button).not.toHaveAttribute('data-selected-variant');
  });

  describe('props types', () => {
    it('bars a variant swap, a size, a shape and a weight on an inline variant', () => {
      type Inline = Extract<VariantAxisProps<never>, { variant: 'inline' }>;
      expectTypeOf<Inline['hoverVariant']>().toEqualTypeOf<undefined>();
      expectTypeOf<Inline['selectedVariant']>().toEqualTypeOf<undefined>();
      expectTypeOf<Inline['size']>().toEqualTypeOf<undefined>();
      expectTypeOf<Inline['shape']>().toEqualTypeOf<undefined>();
      expectTypeOf<Inline['fontWeight']>().toEqualTypeOf<undefined>();
    });

    it('bars a variant swap on a bare variant', () => {
      type Bare = Extract<VariantAxisProps<never>, { variant: 'bare' }>;
      expectTypeOf<Bare['hoverVariant']>().toEqualTypeOf<undefined>();
      expectTypeOf<Bare['selectedVariant']>().toEqualTypeOf<undefined>();
    });
  });
});
