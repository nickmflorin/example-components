import { describe, expect, it } from 'vitest';

import type {
  StripItemEstimate,
  StripMetrics,
} from '../../../../src/components/strips/util/estimate';
import type { StripLayout } from '../../../../src/components/strips/util/layout';

import { estimateStripWidth } from '../../../../src/components/strips/util/estimate';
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

const PlainItem = {
  hasCount: false,
  hasIcon: false,
  labelLength: 5,
} as const satisfies StripItemEstimate;

const RichItem = {
  hasCount: true,
  hasIcon: true,
  labelLength: 3,
} as const satisfies StripItemEstimate;

const Items = [PlainItem, RichItem] as const;

describe('estimateStripWidth', () => {
  it.each<[string, StripLayout, number]>([
    [
      'sums the item widths, the gaps and the shell edges in a labels row',
      { content: StripContent.Labels, orientation: StripOrientation.Horizontal },
      152,
    ],
    [
      'takes the widest item plus the shell edges in a labels column',
      { content: StripContent.Labels, orientation: StripOrientation.Vertical },
      90,
    ],
    [
      'drops the label width but keeps the icon and the count in an icons row',
      { content: StripContent.Icons, orientation: StripOrientation.Horizontal },
      84,
    ],
    [
      'takes the widest item in an icons column',
      { content: StripContent.Icons, orientation: StripOrientation.Vertical },
      56,
    ],
  ])('%s', (_case, layout, expected) => {
    expect(estimateStripWidth(layout, { items: Items, metrics: Metrics })).toBe(expected);
  });

  it('counts the icon of an item that has one beside its label', () => {
    expect(
      estimateStripWidth(
        { content: StripContent.Labels, orientation: StripOrientation.Vertical },
        { items: [{ hasCount: false, hasIcon: true, labelLength: 5 }], metrics: Metrics },
      ),
    ).toBe(86);
  });

  it('rounds the width up to a whole pixel', () => {
    expect(
      estimateStripWidth(
        { content: StripContent.Labels, orientation: StripOrientation.Horizontal },
        {
          items: [{ hasCount: false, hasIcon: false, labelLength: 3 }],
          metrics: { ...Metrics, charWidthPx: 7.8, itemEdgePx: 0, shellEdgePx: 0 },
        },
      ),
    ).toBe(24);
  });

  it.each<[string, StripOrientation]>([
    ['row', StripOrientation.Horizontal],
    ['column', StripOrientation.Vertical],
  ])('is the shell edges alone for an empty %s', (_case, orientation) => {
    expect(
      estimateStripWidth(
        { content: StripContent.Labels, orientation },
        { items: [], metrics: Metrics },
      ),
    ).toBe(6);
  });
});
