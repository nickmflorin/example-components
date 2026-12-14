import { describe, expect, it } from 'vitest';

import type { StripLayout } from '../../../../src/components/strips/util/layout';

import {
  AutoStripLadder,
  LabelledRowStripLayout,
  StripContent,
  stripLadderSteps,
  StripOrientation,
} from '../../../../src/components/strips/util/layout';

const IconsRow = {
  content: StripContent.Icons,
  orientation: StripOrientation.Horizontal,
} as const satisfies StripLayout;

const LabelsColumn = {
  content: StripContent.Labels,
  orientation: StripOrientation.Vertical,
} as const satisfies StripLayout;

describe('strip layout constants', () => {
  it('freezes the content and orientation sets', () => {
    expect(Object.isFrozen(StripContent)).toBe(true);
    expect(Object.isFrozen(StripOrientation)).toBe(true);
    expect(Object.values(StripContent).toSorted()).toStrictEqual(['icons', 'labels']);
    expect(Object.values(StripOrientation).toSorted()).toStrictEqual(['horizontal', 'vertical']);
  });

  it('defines the labelled row and the auto ladder', () => {
    expect(LabelledRowStripLayout).toStrictEqual({ content: 'labels', orientation: 'horizontal' });
    expect(AutoStripLadder).toStrictEqual([LabelledRowStripLayout, IconsRow, LabelsColumn]);
    expect(Object.isFrozen(AutoStripLadder)).toBe(true);
  });
});

describe('stripLadderSteps', () => {
  it('treats a single layout as a one-step ladder', () => {
    expect(stripLadderSteps(LabelsColumn, { hasIconOnEveryItem: true })).toStrictEqual([
      LabelsColumn,
    ]);
  });

  it('returns an array ladder as its steps when every item has an icon', () => {
    expect(stripLadderSteps(AutoStripLadder, { hasIconOnEveryItem: true })).toStrictEqual([
      LabelledRowStripLayout,
      IconsRow,
      LabelsColumn,
    ]);
  });

  it('turns an icon step into a label step when not every item has an icon', () => {
    expect(stripLadderSteps(IconsRow, { hasIconOnEveryItem: false })).toStrictEqual([
      LabelledRowStripLayout,
    ]);
  });

  it('reduces the auto ladder to a labels row then a labels column without icons', () => {
    expect(stripLadderSteps(AutoStripLadder, { hasIconOnEveryItem: false })).toStrictEqual([
      LabelledRowStripLayout,
      LabelsColumn,
    ]);
  });

  it('collapses only consecutive duplicates', () => {
    expect(
      stripLadderSteps([LabelledRowStripLayout, LabelsColumn, LabelledRowStripLayout], {
        hasIconOnEveryItem: false,
      }),
    ).toStrictEqual([LabelledRowStripLayout, LabelsColumn, LabelledRowStripLayout]);
  });
});
