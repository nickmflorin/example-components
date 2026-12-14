import { describe, expect, it } from 'vitest';

import type {
  StripItemEstimate,
  StripMetrics,
} from '../../../../src/components/strips/util/estimate';
import type { StripStep } from '../../../../src/components/strips/util/steps';

import { estimateStripStepWidth } from '../../../../src/components/strips/util/estimate';
import { StripContent, StripOrientation } from '../../../../src/components/strips/util/layout';

const Metrics = {
  charWidthPx: 10,
  countWidthPx: 20,
  iconPx: 16,
  itemEdgePx: 5,
  itemGapPx: 2,
  partGapPx: 4,
  shellEdgePx: 3,
} as const satisfies StripMetrics;

const Items = [
  { hasCount: false, hasIcon: false, labelLength: 5, value: 'a' },
  { hasCount: true, hasIcon: true, labelLength: 3, value: 'b' },
] as const satisfies readonly StripItemEstimate[];

const MoreEstimate = { hasCount: false, hasIcon: true, labelLength: 4 } as const;

const RowLayout = {
  content: StripContent.Labels,
  orientation: StripOrientation.Horizontal,
} as const;

describe('estimateStripStepWidth', () => {
  it('measures a ladder step as the strip width in its layout', () => {
    expect(estimateStripStepWidth({ layout: RowLayout }, { items: Items, metrics: Metrics })).toBe(
      152,
    );
  });

  it.each<[string, StripStep, number]>([
    [
      'leaves out a hidden tab and adds nothing when no More trigger shows',
      { hidden: ['b'], isWrapped: false, layout: RowLayout, overflow: null },
      66,
    ],
    [
      'charges a shown More trigger as an icon beside its label, in the row',
      {
        hidden: ['b'],
        isWrapped: false,
        layout: RowLayout,
        overflow: { estimate: MoreEstimate, isActiveInside: false },
      },
      138,
    ],
    [
      'charges the More trigger with its label even where the step shows icons alone',
      {
        hidden: ['b'],
        isWrapped: false,
        layout: { content: StripContent.Icons, orientation: StripOrientation.Horizontal },
        overflow: { estimate: MoreEstimate, isActiveInside: false },
      },
      104,
    ],
    [
      'takes the widest item, the More trigger included, in a column',
      {
        hidden: ['b'],
        isWrapped: false,
        layout: { content: StripContent.Labels, orientation: StripOrientation.Vertical },
        overflow: { estimate: MoreEstimate, isActiveInside: false },
      },
      76,
    ],
    [
      'measures a wrapped row as a column',
      { hidden: [], isWrapped: true, layout: RowLayout, overflow: null },
      90,
    ],
    [
      'counts every tab in the row when none is hidden',
      { hidden: [], isWrapped: false, layout: RowLayout, overflow: null },
      152,
    ],
  ])('%s', (_case, step, expected) => {
    expect(estimateStripStepWidth(step, { items: Items, metrics: Metrics })).toBe(expected);
  });

  it.each<[string, StripStep, StripMetrics, number]>([
    [
      'charges the step padding in place of the item edge on every item',
      { hidden: [], isWrapped: false, itemPaddingPx: 3, layout: RowLayout, overflow: null },
      Metrics,
      144,
    ],
    [
      'adds the item border to the step padding',
      { hidden: [], isWrapped: false, itemPaddingPx: 3, layout: RowLayout, overflow: null },
      { ...Metrics, itemBorderPx: 1 },
      148,
    ],
    [
      'charges the More trigger at the step padding as well',
      {
        hidden: ['b'],
        isWrapped: false,
        itemPaddingPx: 3,
        layout: RowLayout,
        overflow: { estimate: MoreEstimate, isActiveInside: false },
      },
      Metrics,
      130,
    ],
    [
      'keeps the item edge for a step that sets no padding, whatever the border',
      { hidden: [], isWrapped: false, layout: RowLayout, overflow: null },
      { ...Metrics, itemBorderPx: 1 },
      152,
    ],
  ])('%s', (_case, step, metrics, expected) => {
    expect(estimateStripStepWidth(step, { items: Items, metrics })).toBe(expected);
  });

  it('never hides an item that carries no value', () => {
    expect(
      estimateStripStepWidth(
        { hidden: ['a'], isWrapped: false, layout: RowLayout, overflow: null },
        { items: [{ hasCount: false, hasIcon: false, labelLength: 5 }], metrics: Metrics },
      ),
    ).toBe(66);
  });
});
