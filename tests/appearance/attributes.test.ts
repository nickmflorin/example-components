import { describe, expect, expectTypeOf, it } from 'vitest';

import { colorAttributes } from '@/appearance/attributes';
import { Color, ColorVariant } from '@/appearance/enums';

describe('colorAttributes', () => {
  it('returns exactly the color and variant data attributes', () => {
    expect(colorAttributes({ color: Color.Neutral, variant: ColorVariant.Soft })).toStrictEqual({
      'data-color': Color.Neutral,
      'data-variant': ColorVariant.Soft,
    });
  });

  it('passes a variant outside ColorVariant through as data-variant', () => {
    expect(colorAttributes({ color: Color.Primary, variant: 'compact' })).toStrictEqual({
      'data-color': Color.Primary,
      'data-variant': 'compact',
    });
  });

  it('writes every optional attribute when given', () => {
    expect(
      colorAttributes({
        color: Color.Neutral,
        hoverColor: Color.Primary,
        hoverVariant: ColorVariant.Solid,
        isSelected: true,
        selectedColor: Color.Primary,
        selectedVariant: ColorVariant.Soft,
        variant: ColorVariant.Soft,
      }),
    ).toStrictEqual({
      'data-color': Color.Neutral,
      'data-hover-color': Color.Primary,
      'data-hover-variant': ColorVariant.Solid,
      'data-selected': '',
      'data-selected-color': Color.Primary,
      'data-selected-variant': ColorVariant.Soft,
      'data-variant': ColorVariant.Soft,
    });
  });

  it('writes each optional attribute on its own and no other', () => {
    expect(
      colorAttributes({ color: Color.Neutral, hoverColor: Color.Primary, variant: 'soft' }),
    ).toStrictEqual({
      'data-color': Color.Neutral,
      'data-hover-color': Color.Primary,
      'data-variant': 'soft',
    });
    expect(
      colorAttributes({ color: Color.Neutral, selectedVariant: 'solid', variant: 'soft' }),
    ).toStrictEqual({
      'data-color': Color.Neutral,
      'data-selected-variant': 'solid',
      'data-variant': 'soft',
    });
  });

  it('writes data-selected as an empty string only when isSelected is true', () => {
    expect(
      colorAttributes({ color: Color.Neutral, isSelected: true, variant: 'soft' }),
    ).toStrictEqual({ 'data-color': Color.Neutral, 'data-selected': '', 'data-variant': 'soft' });
    expect(
      colorAttributes({ color: Color.Neutral, isSelected: false, variant: 'soft' }),
    ).toStrictEqual({ 'data-color': Color.Neutral, 'data-variant': 'soft' });
    expect(colorAttributes({ color: Color.Neutral, variant: 'soft' })).toStrictEqual({
      'data-color': Color.Neutral,
      'data-variant': 'soft',
    });
  });

  it('types the variant vocabulary and the swap variants from the call', () => {
    const attributes = colorAttributes<'compact' | 'wide', 'compact'>({
      color: Color.Primary,
      hoverVariant: 'compact',
      variant: 'wide',
    });
    expectTypeOf(attributes['data-variant']).toEqualTypeOf<'compact' | 'wide'>();
    expectTypeOf(attributes['data-hover-variant']).toEqualTypeOf<'compact' | undefined>();
    expectTypeOf(attributes['data-selected-variant']).toEqualTypeOf<'compact' | undefined>();
  });
});
