import { describe, expect, it } from 'vitest';

import type { StripLayoutState } from '../../../../src/components/strips/hooks';
import type { StripLayout } from '../../../../src/components/strips/util/layout';

import { isStripIconOnly, stripListClasses } from '../../../../src/components/strips/util/classes';
import { StripContent, StripOrientation } from '../../../../src/components/strips/util/layout';

const Fitting = {
  hasLayoutRules: true,
  instance: 'strip-1',
  styleSheet: '',
} as const;

const StretchOnlyFitting = {
  hasLayoutRules: false,
  instance: 'strip-1',
  styleSheet: '',
} as const;

const layoutOf = (content: StripContent, orientation: StripOrientation): StripLayout => ({
  content,
  orientation,
});

describe('stripListClasses', () => {
  it('only forbids wrapping while a fitting ladder is in charge of the layout', () => {
    expect(stripListClasses({ fitting: Fitting, layout: null }, { isWrapEnabled: true })).toBe(
      'flex-nowrap',
    );
  });

  it('forbids wrapping while the layout is not yet known, whatever the fitting writes', () => {
    expect(
      stripListClasses({ fitting: StretchOnlyFitting, layout: null }, { isWrapEnabled: true }),
    ).toBe('flex-nowrap');
  });

  it('classes a layout itself where the fitting writes no layout rules', () => {
    expect(
      stripListClasses(
        {
          fitting: StretchOnlyFitting,
          layout: layoutOf(StripContent.Labels, StripOrientation.Horizontal),
        },
        { isWrapEnabled: true },
      ),
    ).toBe('flex-wrap');
  });

  it.each<[string, boolean, string]>([
    ['does not wrap by default', false, 'flex-nowrap'],
    ['wraps where wrapping is enabled', true, 'flex-wrap'],
  ])('%s a horizontal labels row', (_case, isWrapEnabled, expected) => {
    expect(
      stripListClasses(
        {
          fitting: null,
          layout: layoutOf(StripContent.Labels, StripOrientation.Horizontal),
        },
        { isWrapEnabled },
      ),
    ).toBe(expected);
  });

  it('hides the labels of an icons layout with a screen-reader-only descendant class', () => {
    expect(
      stripListClasses(
        { fitting: null, layout: layoutOf(StripContent.Icons, StripOrientation.Horizontal) },
        { isWrapEnabled: false },
      ).split(' '),
    ).toContain('[&_[data-strip-label]]:sr-only');
  });

  it.each<[string, boolean]>([
    ['by default', false],
    ['even where wrapping is enabled', true],
  ])('stacks a vertical layout in a column that does not wrap %s', (_case, isWrapEnabled) => {
    expect(
      stripListClasses(
        { fitting: null, layout: layoutOf(StripContent.Labels, StripOrientation.Vertical) },
        { isWrapEnabled },
      ).split(' '),
    ).toStrictEqual(['flex-col', 'flex-nowrap']);
  });
});

describe('isStripIconOnly', () => {
  it.each<[string, StripLayoutState, boolean]>([
    [
      'an icons layout',
      { fitting: null, layout: layoutOf(StripContent.Icons, StripOrientation.Horizontal) },
      true,
    ],
    [
      'a labels layout',
      { fitting: null, layout: layoutOf(StripContent.Labels, StripOrientation.Horizontal) },
      false,
    ],
    ['a layout not yet measured', { fitting: Fitting, layout: null }, false],
  ])('is %s: %s', (_case, state, expected) => {
    expect(isStripIconOnly(state)).toBe(expected);
  });
});
