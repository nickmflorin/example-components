import { describe, expect, it } from 'vitest';

import type {
  StripStretchDistribution,
  StripStretchPoint,
} from '../../../../src/components/strips/util/layout';
import type { FittedStripSteps } from '../../../../src/components/strips/util/style-sheet';

import { StripContent, StripOrientation } from '../../../../src/components/strips/util/layout';
import {
  fittingStripStep,
  isStripStretchedAt,
  stripLayoutStyleSheet,
  stripStretchStyleSheet,
} from '../../../../src/components/strips/util/style-sheet';

const Steps = [
  {
    layout: { content: StripContent.Labels, orientation: StripOrientation.Horizontal },
    width: 300,
  },
  {
    layout: { content: StripContent.Icons, orientation: StripOrientation.Horizontal },
    width: 200,
  },
  {
    layout: { content: StripContent.Labels, orientation: StripOrientation.Vertical },
    width: 100,
  },
] as const satisfies FittedStripSteps;

const Scope = '[data-strip-instance="strip-1"]';

const RowListRule =
  `${Scope} [data-strip-list]{flex-direction:revert-layer;` + 'align-items:revert-layer}';

const ColumnListRule = `${Scope} [data-strip-list]{flex-direction:column;align-items:stretch}`;

const ShownLabelRule =
  `${Scope} [data-strip-label]{position:revert-layer;width:revert-layer;height:revert-layer;` +
  'margin:revert-layer;padding:revert-layer;border-width:revert-layer;overflow:revert-layer;' +
  'clip:revert-layer;white-space:revert-layer}';

const HiddenLabelRule =
  `${Scope} [data-strip-label]{position:absolute;width:1px;height:1px;margin:-1px;padding:0;` +
  'border-width:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}';

const DividerShownRule = `${Scope} [data-strip-list]>*::before{display:revert-layer}`;

const DividerHiddenRule = `${Scope} [data-strip-list]>*::before{display:none}`;

describe('stripLayoutStyleSheet', () => {
  it('writes a single step unconditionally, scoped to the instance', () => {
    expect(stripLayoutStyleSheet([Steps[0]], { instance: 'strip-1' })).toBe(
      RowListRule + ShownLabelRule + DividerShownRule,
    );
  });

  it('writes the first step unconditionally and each later one under the previous width', () => {
    expect(stripLayoutStyleSheet(Steps, { instance: 'strip-1' })).toBe(
      RowListRule +
        ShownLabelRule +
        DividerShownRule +
        `@container (width < ` +
        `300px){${RowListRule}${HiddenLabelRule}${DividerShownRule}}@container (width < ` +
        `200px){${ColumnListRule}${ShownLabelRule}${DividerHiddenRule}}`,
    );
  });

  it.each<[string, (typeof Steps)[number], string]>([
    ['a row of labels', Steps[0], DividerShownRule],
    ['a row of icons', Steps[1], DividerShownRule],
    ['a column', Steps[2], DividerHiddenRule],
  ])('writes the tab dividers for %s as the layout allows', (_case, step, dividerRule) => {
    expect(stripLayoutStyleSheet([step], { instance: 'strip-1' })).toContain(dividerRule);
  });
});

const WrapRevertedListRule =
  `${Scope} ` +
  `[data-strip-list]{flex-direction:revert-layer;align-items:revert-layer;flex-wrap:revert-layer}`;

const WrappedListRule =
  `${Scope} [data-strip-list]{flex-direction:revert-layer;align-items:revert-layer;` +
  'flex-wrap:wrap}';

const itemRules = (...values: readonly string[]): string =>
  `${Scope} [data-strip-item]{display:revert-layer}` +
  values.map(value => `${Scope} [data-strip-item="${value}"]{display:none}`).join('');

const CollapsedHiddenRule = `${Scope} [data-strip-collapsed]{display:none}`;

const CollapsedShellRule =
  `${Scope} ` +
  `[data-strip-list]{padding:0;border-width:0;background-color:transparent;backdrop-filter:none}`;

const CollapsedShownRule = `${Scope} [data-strip-collapsed]{display:revert-layer}`;

const AbsentSlotRules =
  `${Scope} [data-strip-overflow]{display:none}${Scope} ` +
  `[data-strip-overflow-label="more"]{visibility:visible}${Scope} ` +
  `[data-strip-overflow-label="active"]{visibility:hidden}${Scope} ` +
  `[data-strip-overflow-surface]{display:none}` +
  CollapsedHiddenRule;

const MoreSlotRules =
  `${Scope} [data-strip-overflow]{display:revert-layer}${Scope} ` +
  `[data-strip-overflow-label="more"]{visibility:visible}${Scope} ` +
  `[data-strip-overflow-label="active"]{visibility:hidden}${Scope} ` +
  `[data-strip-overflow-surface]{display:none}` +
  CollapsedHiddenRule;

const ActiveSlotRules =
  `${Scope} [data-strip-overflow]{display:revert-layer}${Scope} ` +
  `[data-strip-overflow-label="more"]{visibility:hidden}${Scope} ` +
  `[data-strip-overflow-label="active"]{visibility:visible}${Scope} ` +
  `[data-strip-overflow-surface]{display:block}` +
  CollapsedHiddenRule;

const CollapsedSlotRules =
  `${Scope} [data-strip-overflow]{display:none}${Scope} ` +
  `[data-strip-overflow-label="more"]{visibility:hidden}${Scope} ` +
  `[data-strip-overflow-label="active"]{visibility:visible}${Scope} ` +
  `[data-strip-overflow-surface]{display:block}` +
  CollapsedShownRule +
  CollapsedShellRule;

const SlotEstimate = { hasCount: false, hasIcon: true, labelLength: 4 } as const;

describe('stripLayoutStyleSheet overflow steps', () => {
  it.each<[string, boolean, string]>([
    ['the More trigger showing its label while the active tab stays inline', false, MoreSlotRules],
    ['the More trigger drawn active, with the active label and surface', true, ActiveSlotRules],
  ])('hides the moved tabs and writes %s', (_case, isActiveInside, slotRules) => {
    expect(
      stripLayoutStyleSheet(
        [
          {
            hidden: ['b', 'c'],
            isWrapped: false,
            layout: Steps[0].layout,
            overflow: { estimate: SlotEstimate, isActiveInside },
            width: 300,
          },
        ],
        { instance: 'strip-1' },
      ),
    ).toBe(
      WrapRevertedListRule + ShownLabelRule + DividerShownRule + itemRules('b', 'c') + slotRules,
    );
  });

  it('hides every tab, the More trigger and shows the collapsed menu for a collapsed step', () => {
    expect(
      stripLayoutStyleSheet(
        [
          {
            hidden: ['a', 'b'],
            isCollapsed: true,
            isWrapped: false,
            layout: Steps[0].layout,
            overflow: { estimate: SlotEstimate, isActiveInside: true },
            width: 300,
          },
        ],
        { instance: 'strip-1' },
      ),
    ).toBe(
      WrapRevertedListRule +
        ShownLabelRule +
        DividerShownRule +
        itemRules('a', 'b') +
        CollapsedSlotRules,
    );
  });

  it('strips the shell of the list only at a collapsed step', () => {
    const open = stripLayoutStyleSheet(
      [{ hidden: [], isWrapped: false, layout: Steps[0].layout, overflow: null, width: 300 }],
      { instance: 'strip-1' },
    );
    expect(open).not.toContain(CollapsedShellRule);
  });

  it('hides the collapsed menu in every step that is not collapsed', () => {
    expect(
      stripLayoutStyleSheet(
        [{ hidden: [], isWrapped: false, layout: Steps[0].layout, overflow: null, width: 300 }],
        { instance: 'strip-1' },
      ),
    ).toContain(CollapsedHiddenRule);
  });

  it('hides the More trigger when no tab has moved', () => {
    expect(
      stripLayoutStyleSheet(
        [{ hidden: [], isWrapped: false, layout: Steps[0].layout, overflow: null, width: 300 }],
        { instance: 'strip-1' },
      ),
    ).toBe(
      WrapRevertedListRule + ShownLabelRule + DividerShownRule + itemRules() + AbsentSlotRules,
    );
  });

  it('wraps the list for a wrapped step', () => {
    expect(
      stripLayoutStyleSheet(
        [{ hidden: [], isWrapped: true, layout: Steps[0].layout, overflow: null, width: 300 }],
        { instance: 'strip-1' },
      ),
    ).toBe(WrappedListRule + ShownLabelRule + DividerHiddenRule + itemRules() + AbsentSlotRules);
  });

  it('escapes quotes and backslashes in a tab value so it stays one attribute value', () => {
    const sheet = stripLayoutStyleSheet(
      [
        {
          hidden: ['a"b\\c'],
          isWrapped: false,
          layout: Steps[0].layout,
          overflow: { estimate: SlotEstimate, isActiveInside: false },
          width: 300,
        },
      ],
      { instance: 'strip-1' },
    );
    expect(sheet).toContain(`${Scope} [data-strip-item="a\\"b\\\\c"]{display:none}`);
  });

  it('writes no overflow rules for a plain ladder step', () => {
    expect(stripLayoutStyleSheet([Steps[0]], { instance: 'strip-1' })).not.toContain(
      'data-strip-item',
    );
  });
});

describe('stripLayoutStyleSheet stretching', () => {
  it.each<[string, (typeof Steps)[number], string]>([
    [
      'a row keeps its width',
      Steps[0],
      `${Scope} [data-strip-list]{flex-direction:revert-layer;align-items:revert-layer;` +
        'width:revert-layer}',
    ],
    [
      'a column fills its container',
      Steps[2],
      `${Scope} [data-strip-list]{flex-direction:column;align-items:stretch;width:100%}`,
    ],
  ])('when stretched when vertical, %s', (_case, step, listRule) => {
    expect(
      stripLayoutStyleSheet([step], { instance: 'strip-1', isStretchedWhenVertical: true }),
    ).toContain(listRule);
  });

  it('writes no width declaration unless asked to', () => {
    expect(stripLayoutStyleSheet([Steps[2]], { instance: 'strip-1' })).toContain(ColumnListRule);
  });
});

const StretchScope = `${Scope}:not([data-strip-measuring])`;

const stretchBlockOf = (query: string, floorPx?: number): string =>
  `@container ${query}{${StretchScope} [data-strip-list]{width:100%}${StretchScope} ` +
  `[data-strip-list]>*{flex-grow:1}${StretchScope} ` +
  `[data-strip-list]>:not([data-strip-collapsed]){justify-content:center}` +
  (floorPx === undefined
    ? ''
    : `${StretchScope} [data-strip-item],${StretchScope} ` +
      `[data-strip-overflow]{padding-inline:${String(floorPx)}px}`) +
  '}';

const StretchRules = (width: number): string => stretchBlockOf(`(width >= ${String(width)}px)`);

describe('stripStretchStyleSheet', () => {
  it('grows the list to its container and its items to fill it, at or above the width', () => {
    expect(
      stripStretchStyleSheet({ firstStepWidth: 300, instance: 'strip-1', stretchFrom: 480 }),
    ).toBe(StretchRules(480));
  });

  it('writes nothing when no width was given', () => {
    expect(stripStretchStyleSheet({ firstStepWidth: 300, instance: 'strip-1' })).toBe('');
  });

  it('is scoped to its own instance', () => {
    expect(
      stripStretchStyleSheet({ firstStepWidth: 300, instance: 'strip-2', stretchFrom: 480 }),
    ).toContain('[data-strip-instance="strip-2"]');
  });

  it('stretches only below the first step width for the compression point', () => {
    expect(
      stripStretchStyleSheet({
        firstStepWidth: 300,
        instance: 'strip-1',
        stretchFrom: 'compression',
      }),
    ).toBe(stretchBlockOf('(width < 300px)'));
  });

  it('follows the first step width the compression point is given', () => {
    expect(
      stripStretchStyleSheet({
        firstStepWidth: 412,
        instance: 'strip-1',
        stretchFrom: 'compression',
      }),
    ).toContain('@container (width < 412px){');
  });

  it('sets the padding floor on the tabs and the More trigger inside the stretch block', () => {
    expect(
      stripStretchStyleSheet({
        firstStepWidth: 300,
        instance: 'strip-1',
        itemPaddingFloorPx: 4,
        stretchFrom: 'compression',
      }),
    ).toBe(stretchBlockOf('(width < 300px)', 4));
  });

  it('writes no padding rule into the stretch block without a floor', () => {
    expect(
      stripStretchStyleSheet({ firstStepWidth: 300, instance: 'strip-1', stretchFrom: 480 }),
    ).not.toContain('padding-inline');
  });

  it('grows every item by the same factor on top of its own width by default', () => {
    expect(
      stripStretchStyleSheet({ firstStepWidth: 300, instance: 'strip-1', stretchFrom: 480 }),
    ).toContain(`${StretchScope} [data-strip-list]>*{flex-grow:1}`);
  });

  it.each<[string, `${StripStretchDistribution}`, string]>([
    ['natural', 'natural', 'flex-grow:1'],
    ['equal', 'equal', 'flex:1 1 0;min-width:max-content'],
  ])('sets the %s distribution on the items of the stretch block', (_case, distribution, rule) => {
    const sheet = stripStretchStyleSheet({
      firstStepWidth: 300,
      instance: 'strip-1',
      stretchDistribution: distribution,
      stretchFrom: 480,
    });
    expect(sheet).toContain(`${StretchScope} [data-strip-list]>*{${rule}}`);
  });

  it('passes the distribution through to the stretch block of a layout sheet', () => {
    expect(
      stripLayoutStyleSheet([Steps[0]], {
        instance: 'strip-1',
        stretchDistribution: 'equal',
        stretchFrom: 480,
      }),
    ).toContain(`${StretchScope} [data-strip-list]>*{flex:1 1 0;min-width:max-content}`);
  });

  it('closes a layout style sheet after its steps', () => {
    expect(stripLayoutStyleSheet([Steps[0]], { instance: 'strip-1', stretchFrom: 480 })).toBe(
      RowListRule + ShownLabelRule + DividerShownRule + StretchRules(480),
    );
  });

  it('measures the compression point against the first step of the layout sheet', () => {
    expect(
      stripLayoutStyleSheet(Steps, { instance: 'strip-1', stretchFrom: 'compression' }),
    ).toContain(stretchBlockOf('(width < 300px)'));
  });

  it('passes the padding floor through to the stretch block of a layout sheet', () => {
    expect(
      stripLayoutStyleSheet([Steps[0]], {
        instance: 'strip-1',
        itemPaddingFloorPx: 4,
        stretchFrom: 480,
      }),
    ).toContain(
      `${StretchScope} [data-strip-item],${StretchScope} [data-strip-overflow]{padding-inline:4px}`,
    );
  });

  it('adds nothing to a layout style sheet when it is not asked to stretch', () => {
    expect(stripLayoutStyleSheet([Steps[0]], { instance: 'strip-1' })).not.toContain('>=');
    expect(stripLayoutStyleSheet([Steps[0]], { instance: 'strip-1' })).not.toContain(
      'data-strip-measuring',
    );
  });
});

describe('isStripStretchedAt', () => {
  it.each<[string, number, `${StripStretchPoint}` | number | undefined, boolean]>([
    ['never without a stretch point', 1000, undefined, false],
    ['at exactly a numeric stretch width', 480, 480, true],
    ['above a numeric stretch width', 600, 480, true],
    ['not below a numeric stretch width', 479, 480, false],
    ['below the first step width at the compression point', 299, 'compression', true],
    ['not at the first step width at the compression point', 300, 'compression', false],
    ['not above the first step width at the compression point', 500, 'compression', false],
  ])('is stretched %s', (_case, available, stretchFrom, expected) => {
    expect(isStripStretchedAt(available, { firstStepWidth: 300, stretchFrom })).toBe(expected);
  });
});

describe('stripLayoutStyleSheet dropped steps', () => {
  it('drops a middle step that is not narrower than the one before it', () => {
    expect(
      stripLayoutStyleSheet(
        [
          { layout: Steps[0].layout, width: 300 },
          { layout: Steps[1].layout, width: 350 },
          { layout: Steps[2].layout, width: 200 },
        ],
        { instance: 'strip-1' },
      ),
    ).toBe(
      RowListRule +
        ShownLabelRule +
        DividerShownRule +
        `@container (width < 300px){${ColumnListRule}${ShownLabelRule}${DividerHiddenRule}}`,
    );
  });

  it('keeps the last step even when it is not narrower than the one before it', () => {
    expect(
      stripLayoutStyleSheet(
        [
          { layout: Steps[0].layout, width: 300 },
          { layout: Steps[2].layout, width: 400 },
        ],
        { instance: 'strip-1' },
      ),
    ).toBe(
      RowListRule +
        ShownLabelRule +
        DividerShownRule +
        `@container (width < 300px){${ColumnListRule}${ShownLabelRule}${DividerHiddenRule}}`,
    );
  });
});

const ItemValues = ['a', 'b', 'c', 'd'] as const;

const overflowSheetOf = (hidden: readonly string[], overflow: 'absent' | 'present'): string =>
  stripLayoutStyleSheet(
    [
      {
        hidden,
        isWrapped: false,
        layout: Steps[0].layout,
        overflow: overflow === 'absent' ? null : { estimate: SlotEstimate, isActiveInside: false },
        width: 300,
      },
    ],
    { instance: 'strip-1', itemValues: ItemValues },
  );

const afterActiveOrHovered = (value: string, target: string): string =>
  `${Scope} ` +
  `[data-strip-item="${value}"]:is([data-state=active],:hover)~${target}::before{display:none}`;

const firstShownRule = (value: string): string =>
  `${Scope} [data-strip-item="${value}"]::before{display:none}`;

describe('stripLayoutStyleSheet dividers', () => {
  it('hides the divider on the first tab the step still shows', () => {
    expect(overflowSheetOf([], 'absent')).toContain(firstShownRule('a'));
  });

  it('moves the first-shown divider rule to the next tab when the first has left the row', () => {
    const sheet = overflowSheetOf(['a'], 'present');
    expect(sheet).toContain(firstShownRule('b'));
    expect(sheet).not.toContain(firstShownRule('a'));
  });

  it('hides the divider after an active or hovered tab across a gap left by a moved tab', () => {
    const sheet = overflowSheetOf(['b'], 'present');
    expect(sheet).toContain(afterActiveOrHovered('a', '[data-strip-item="c"]'));
  });

  it('writes no such rule between tabs that are still neighbors in the row', () => {
    const sheet = overflowSheetOf(['b'], 'present');
    expect(sheet).not.toContain(afterActiveOrHovered('c', '[data-strip-item="d"]'));
    expect(sheet).not.toContain(afterActiveOrHovered('d', '[data-strip-overflow]'));
  });

  it('reaches the More trigger from the last shown tab when tabs left after it', () => {
    const sheet = overflowSheetOf(['c', 'd'], 'present');
    expect(sheet).toContain(afterActiveOrHovered('b', '[data-strip-overflow]'));
  });

  it('writes no rule toward a More trigger that is not shown', () => {
    expect(overflowSheetOf([], 'absent')).not.toContain('~[data-strip-overflow]');
  });

  it('writes neither rule for a collapsed step, which shows no tab', () => {
    const sheet = stripLayoutStyleSheet(
      [
        {
          hidden: [...ItemValues],
          isCollapsed: true,
          isWrapped: false,
          layout: Steps[0].layout,
          overflow: { estimate: SlotEstimate, isActiveInside: false },
          width: 300,
        },
      ],
      { instance: 'strip-1', itemValues: ItemValues },
    );
    expect(sheet).not.toContain(':is([data-state=active],:hover)');
    expect(sheet).not.toContain('[data-strip-item="a"]::before');
  });

  it('writes no per-tab divider rule without the tab values', () => {
    expect(
      stripLayoutStyleSheet(
        [{ hidden: ['b'], isWrapped: false, layout: Steps[0].layout, overflow: null, width: 300 }],
        { instance: 'strip-1' },
      ),
    ).not.toContain('[data-strip-item="a"]::before');
  });
});

describe('stripLayoutStyleSheet item padding', () => {
  it('sets the inline padding of the tabs and the More trigger at a compressed step', () => {
    const sheet = stripLayoutStyleSheet(
      [
        {
          hidden: [],
          isWrapped: false,
          itemPaddingPx: 12,
          layout: Steps[0].layout,
          overflow: null,
          width: 300,
        },
      ],
      { instance: 'strip-1' },
    );
    expect(sheet).toContain(
      `${Scope} [data-strip-item],${Scope} [data-strip-overflow]{padding-inline:12px}`,
    );
  });

  it('writes no padding rule for a step that sets none', () => {
    expect(overflowSheetOf([], 'absent')).not.toContain('padding-inline');
  });
});

describe('fittingStripStep', () => {
  it.each<[string, number, number]>([
    ['the first step when there is room for it', 1000, 300],
    ['the first step at exactly its width', 300, 300],
    ['the second step when the first no longer fits', 250, 200],
    ['the last step when it fits', 150, 100],
    ['the last step when nothing fits', 50, 100],
  ])('picks %s', (_case, available, expectedWidth) => {
    expect(fittingStripStep(Steps, available).width).toBe(expectedWidth);
  });
});
