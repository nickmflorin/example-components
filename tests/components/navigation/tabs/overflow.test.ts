import { describe, expect, it } from 'vitest';

import type {
  TabOverflowPolicy,
  TabOverflowStepsOptions,
} from '../../../../src/components/navigation/tabs/overflow';
import type { StripStep } from '../../../../src/components/strips/util/steps';

import {
  tabMenuCandidatesOf,
  tabOverflowSteps,
  tabsInMenu,
} from '../../../../src/components/navigation/tabs/overflow';
import { TabMenuOrder, TabOverflow } from '../../../../src/components/navigation/tabs/types';
import { StripContent, StripOrientation } from '../../../../src/components/strips/util/layout';

interface PolicyOverrides {
  readonly hasIcon?: boolean;
  readonly labelLength?: number;
  readonly overflow?: `${TabOverflow}`;
  readonly overflowPriority?: number;
}

const policy = (
  value: string,
  { hasIcon = true, labelLength = 5, overflow = TabOverflow.Auto, ...rest }: PolicyOverrides = {},
): TabOverflowPolicy => ({
  ...rest,
  estimate: { hasCount: false, hasIcon, labelLength, value },
  overflow,
  value,
});

const optionsOf = (overrides: Partial<TabOverflowStepsOptions> = {}): TabOverflowStepsOptions => ({
  activeValue: null,
  contents: [StripContent.Labels],
  fallback: 'stack',
  maxVisible: 99,
  minVisible: 1,
  moreLabelLength: 4,
  ...overrides,
});

const hiddenOf = (steps: readonly StripStep[]): readonly (readonly string[] | undefined)[] =>
  steps.map(step => step.hidden);

const contentCountsOf = (steps: readonly StripStep[]): readonly string[] =>
  steps.map(step => `${step.layout.content}:${step.hidden?.length}`);

describe('tabOverflowSteps', () => {
  describe('removal order', () => {
    it.each<[string, readonly TabOverflowPolicy[], readonly string[]]>([
      [
        'removes Auto tabs with no priority from the end of the source order',
        [policy('a'), policy('b'), policy('c'), policy('d')],
        ['d', 'c', 'b'],
      ],
      [
        'removes prioritized tabs first, highest first and ties in source order, then the rest ' +
          'from the end',
        [
          policy('a', { overflowPriority: 1 }),
          policy('b'),
          policy('c', { overflowPriority: 5 }),
          policy('d', { overflowPriority: 5 }),
          policy('e'),
        ],
        ['c', 'd', 'a', 'e'],
      ],
      [
        'treats a priority of zero as a priority',
        [policy('a'), policy('b', { overflowPriority: 0 }), policy('c')],
        ['b', 'c'],
      ],
      [
        'never removes a Never tab, and ignores its priority',
        [policy('a', { overflow: 'never', overflowPriority: 9 }), policy('b'), policy('c')],
        ['c', 'b'],
      ],
    ])('%s', (_case, tabs, expectedOrder) => {
      const steps = tabOverflowSteps(tabs, optionsOf());
      expect(steps.at(-2)?.hidden).toStrictEqual(expectedOrder);
    });

    it('lists every removal prefix as its own step, then the fallback', () => {
      const steps = tabOverflowSteps(
        [policy('a'), policy('b'), policy('c'), policy('d')],
        optionsOf(),
      );
      expect(hiddenOf(steps)).toStrictEqual([[], ['d'], ['d', 'c'], ['d', 'c', 'b'], []]);
    });
  });

  describe('Always tabs', () => {
    it.each<[string, readonly TabOverflowPolicy[]]>([
      [
        'keeps an Always tab in the menu at every step, ahead of the removed tabs',
        [policy('a', { overflow: 'always' }), policy('b'), policy('c')],
      ],
      [
        'ignores the priority of an Always tab',
        [policy('a', { overflow: 'always', overflowPriority: 9 }), policy('b'), policy('c')],
      ],
    ])('%s', (_case, tabs) => {
      expect(hiddenOf(tabOverflowSteps(tabs, optionsOf()))).toStrictEqual([
        ['a'],
        ['a', 'c'],
        ['a'],
      ]);
    });

    it('counts only the tabs that stay inline against minVisible', () => {
      const steps = tabOverflowSteps(
        [policy('a', { overflow: 'always' }), policy('b'), policy('c')],
        optionsOf({ minVisible: 2 }),
      );
      expect(hiddenOf(steps)).toStrictEqual([['a'], ['a']]);
    });
  });

  describe('minVisible and maxVisible', () => {
    const four = [policy('a'), policy('b'), policy('c'), policy('d')];

    it.each<[string, Partial<TabOverflowStepsOptions>, readonly (readonly string[])[]]>([
      ['never removes below minVisible', { minVisible: 3 }, [[], ['d'], []]],
      [
        'offers only the full row when minVisible exceeds the tab count',
        { minVisible: 10 },
        [[], []],
      ],
      [
        'removes enough tabs to leave maxVisible inline, in every step and the fallback',
        { maxVisible: 2 },
        [
          ['d', 'c'],
          ['d', 'c', 'b'],
          ['d', 'c'],
        ],
      ],
      [
        'lets maxVisible win where it conflicts with minVisible',
        { maxVisible: 1, minVisible: 3 },
        [
          ['d', 'c', 'b'],
          ['d', 'c', 'b'],
        ],
      ],
    ])('%s', (_case, overrides, expected) => {
      expect(hiddenOf(tabOverflowSteps(four, optionsOf(overrides)))).toStrictEqual(expected);
    });

    it('cannot remove more tabs than the Auto tabs it may remove', () => {
      const steps = tabOverflowSteps(
        [policy('a', { overflow: 'never' }), policy('b', { overflow: 'never' }), policy('c')],
        optionsOf({ maxVisible: 1 }),
      );
      expect(hiddenOf(steps)).toStrictEqual([['c'], ['c']]);
    });
  });

  describe('contents', () => {
    const tabsWithIcons = [policy('a'), policy('b'), policy('c')];

    it('tries each content in order across every removal count before the fallback', () => {
      const steps = tabOverflowSteps(
        tabsWithIcons,
        optionsOf({ contents: [StripContent.Labels, StripContent.Icons] }),
      );
      expect(contentCountsOf(steps)).toStrictEqual([
        'labels:0',
        'labels:1',
        'labels:2',
        'icons:0',
        'icons:1',
        'icons:2',
        'labels:0',
      ]);
    });

    it('drops the Icons step when an inline tab has no icon', () => {
      const steps = tabOverflowSteps(
        [policy('a'), policy('b', { hasIcon: false }), policy('c')],
        optionsOf({ contents: [StripContent.Labels, StripContent.Icons] }),
      );
      expect(contentCountsOf(steps)).toStrictEqual([
        'labels:0',
        'labels:1',
        'labels:2',
        'labels:0',
      ]);
    });

    it('keeps the Icons step when only an Always tab lacks an icon', () => {
      const steps = tabOverflowSteps(
        [policy('a', { hasIcon: false, overflow: 'always' }), policy('b'), policy('c')],
        optionsOf({ contents: [StripContent.Labels, StripContent.Icons] }),
      );
      expect(contentCountsOf(steps)).toStrictEqual([
        'labels:1',
        'labels:2',
        'icons:1',
        'icons:2',
        'labels:1',
      ]);
    });

    it('is the fallback alone when the only content is Icons and a tab has no icon', () => {
      const steps = tabOverflowSteps(
        [policy('a'), policy('b', { hasIcon: false })],
        optionsOf({ contents: [StripContent.Icons] }),
      );
      expect(steps).toStrictEqual([
        {
          hidden: [],
          isWrapped: false,
          layout: { content: StripContent.Labels, orientation: StripOrientation.Vertical },
          overflow: null,
        },
      ]);
    });

    it('does not repeat a content listed twice', () => {
      const steps = tabOverflowSteps(
        tabsWithIcons,
        optionsOf({ contents: [StripContent.Labels, StripContent.Labels] }),
      );
      expect(contentCountsOf(steps)).toStrictEqual([
        'labels:0',
        'labels:1',
        'labels:2',
        'labels:0',
      ]);
    });
  });

  describe('item paddings', () => {
    const four = [policy('a'), policy('b'), policy('c'), policy('d')];

    const paddingsOf = (steps: readonly StripStep[]): readonly (number | undefined)[] =>
      steps.map(step => step.itemPaddingPx);

    it('inserts a compression step per padding before any tab moves into More', () => {
      const steps = tabOverflowSteps(four, optionsOf({ itemPaddings: [12, 10] }));
      expect(paddingsOf(steps)).toStrictEqual([undefined, 12, 10, 10, 10, 10, 10]);
      expect(steps.map(step => step.hidden?.length)).toStrictEqual([0, 0, 0, 1, 2, 3, 0]);
    });

    it('moves no tab in the compression steps, and shows no More trigger there', () => {
      const steps = tabOverflowSteps(four, optionsOf({ itemPaddings: [12, 10] }));
      expect(hiddenOf(steps.slice(0, 3))).toStrictEqual([[], [], []]);
      expect(steps.slice(0, 3).map(step => step.overflow)).toStrictEqual([null, null, null]);
    });

    it('keeps the tightest padding on every step that moves tabs, and the stack', () => {
      const steps = tabOverflowSteps(four, optionsOf({ itemPaddings: [12, 10] }));
      expect(paddingsOf(steps.slice(3))).toStrictEqual([10, 10, 10, 10]);
      expect(steps.at(-1)?.layout.orientation).toBe(StripOrientation.Vertical);
    });

    it('keeps the tightest padding for the wrap fallback', () => {
      const steps = tabOverflowSteps(four, optionsOf({ fallback: 'wrap', itemPaddings: [12, 10] }));
      expect(steps.at(-1)?.itemPaddingPx).toBe(10);
    });

    it('sets no padding on the menu fallback, which hides every tab', () => {
      const steps = tabOverflowSteps(four, optionsOf({ fallback: 'menu', itemPaddings: [12, 10] }));
      expect(steps.at(-1)?.itemPaddingPx).toBeUndefined();
    });

    it('repeats the compression steps for each content', () => {
      const steps = tabOverflowSteps(
        four,
        optionsOf({ contents: [StripContent.Labels, StripContent.Icons], itemPaddings: [12, 10] }),
      );
      expect(contentCountsOf(steps)).toStrictEqual([
        'labels:0',
        'labels:0',
        'labels:0',
        'labels:1',
        'labels:2',
        'labels:3',
        'icons:0',
        'icons:0',
        'icons:0',
        'icons:1',
        'icons:2',
        'icons:3',
        'labels:0',
      ]);
    });

    it('carries no padding key at all when none is given', () => {
      const steps = tabOverflowSteps(four, optionsOf());
      expect(steps.map(step => 'itemPaddingPx' in step)).toStrictEqual(steps.map(() => false));
    });
  });

  describe('fallback', () => {
    const tabs = [policy('a'), policy('b')];

    it('stacks the labels in a column for the Stack fallback', () => {
      const fallback = tabOverflowSteps(tabs, optionsOf({ fallback: 'stack' })).at(-1);
      expect(fallback).toStrictEqual(
        expect.objectContaining({
          isWrapped: false,
          layout: { content: StripContent.Labels, orientation: StripOrientation.Vertical },
        }),
      );
    });

    it('keeps the row and wraps it for the Wrap fallback', () => {
      const fallback = tabOverflowSteps(tabs, optionsOf({ fallback: 'wrap' })).at(-1);
      expect(fallback).toStrictEqual(
        expect.objectContaining({
          isWrapped: true,
          layout: { content: StripContent.Labels, orientation: StripOrientation.Horizontal },
        }),
      );
    });

    it('marks no row step as wrapped', () => {
      const steps = tabOverflowSteps(tabs, optionsOf({ fallback: 'wrap' }));
      expect(steps.slice(0, -1).map(step => step.isWrapped)).toStrictEqual([false, false]);
    });

    it.each<['stack' | 'wrap']>([['stack'], ['wrap']])(
      'does not collapse the strip for the %s fallback',
      fallback => {
        const steps = tabOverflowSteps(tabs, optionsOf({ fallback }));
        expect(steps.map(step => step.isCollapsed)).toStrictEqual([
          undefined,
          undefined,
          undefined,
        ]);
      },
    );

    describe('the Menu fallback', () => {
      const menuTabs = [
        policy('a'),
        policy('b', { labelLength: 8 }),
        policy('c', { labelLength: 12, overflow: 'never' }),
      ];

      it('hides every tab, the never tabs included, and collapses the strip', () => {
        const fallback = tabOverflowSteps(menuTabs, optionsOf({ fallback: 'menu' })).at(-1);
        expect(fallback).toStrictEqual(
          expect.objectContaining({
            hidden: ['a', 'b', 'c'],
            isCollapsed: true,
            isWrapped: false,
            layout: { content: StripContent.Labels, orientation: StripOrientation.Horizontal },
          }),
        );
      });

      it('follows the row steps, which stay expanded', () => {
        const steps = tabOverflowSteps(menuTabs, optionsOf({ fallback: 'menu' }));
        expect(steps.slice(0, -1).every(step => step.isCollapsed !== true)).toBe(true);
        expect(steps.at(-1)?.isCollapsed).toBe(true);
      });

      it('is the only step when the contents leave no row to try', () => {
        const steps = tabOverflowSteps(
          [policy('a'), policy('b', { hasIcon: false })],
          optionsOf({ contents: [StripContent.Icons], fallback: 'menu' }),
        );
        expect(steps).toHaveLength(1);
        expect(steps[0].isCollapsed).toBe(true);
      });

      it('estimates the trigger at the widest label of the menu, the never tabs included', () => {
        const fallback = tabOverflowSteps(menuTabs, optionsOf({ fallback: 'menu' })).at(-1);
        expect(fallback?.overflow?.estimate).toStrictEqual({
          hasCount: false,
          hasIcon: true,
          labelLength: 12,
        });
      });

      it('estimates the trigger at the More label when it is the widest', () => {
        const fallback = tabOverflowSteps(
          menuTabs,
          optionsOf({ fallback: 'menu', moreLabelLength: 20 }),
        ).at(-1);
        expect(fallback?.overflow?.estimate.labelLength).toBe(20);
      });

      it.each<[string, null | string, boolean]>([
        ['draws the trigger inactive when no tab is active', null, false],
        ['draws the trigger as showing the active tab when one is', 'b', true],
      ])('%s', (_case, activeValue, isActiveInside) => {
        const fallback = tabOverflowSteps(
          menuTabs,
          optionsOf({ activeValue, fallback: 'menu' }),
        ).at(-1);
        expect(fallback?.overflow?.isActiveInside).toBe(isActiveInside);
      });
    });
  });

  describe('the More slot', () => {
    const tabs = [policy('a'), policy('b', { labelLength: 8 }), policy('c', { labelLength: 6 })];

    it('is absent while nothing is hidden', () => {
      expect(tabOverflowSteps(tabs, optionsOf())[0].overflow).toBeNull();
    });

    it('is estimated at the widest candidate label while the active tab stays inline', () => {
      const steps = tabOverflowSteps(tabs, optionsOf({ activeValue: 'a' }));
      expect(steps.at(1)?.overflow).toStrictEqual({
        estimate: { hasCount: false, hasIcon: true, labelLength: 8 },
        isActiveInside: false,
      });
    });

    it(
      'keeps the same estimate once the active tab is hidden, ' + 'so the trigger never resizes',
      () => {
        const steps = tabOverflowSteps(tabs, optionsOf({ activeValue: 'c' }));
        expect(steps.at(1)?.overflow).toStrictEqual({
          estimate: { hasCount: false, hasIcon: true, labelLength: 8 },
          isActiveInside: true,
        });
      },
    );

    it('is estimated at the More label when it is wider than every candidate', () => {
      const steps = tabOverflowSteps(tabs, optionsOf({ moreLabelLength: 20 }));
      expect(steps.at(1)?.overflow?.estimate.labelLength).toBe(20);
    });

    it('leaves a tab that never moves out of the estimate', () => {
      const steps = tabOverflowSteps(
        [policy('a', { labelLength: 30, overflow: 'never' }), policy('b'), policy('c')],
        optionsOf(),
      );
      expect(steps.at(1)?.overflow?.estimate.labelLength).toBe(5);
    });

    it('treats an Always tab as hidden when it is the active one', () => {
      const steps = tabOverflowSteps(
        [policy('a', { labelLength: 9, overflow: 'always' }), policy('b')],
        optionsOf({ activeValue: 'a' }),
      );
      expect(steps[0].overflow).toStrictEqual({
        estimate: { hasCount: false, hasIcon: true, labelLength: 9 },
        isActiveInside: true,
      });
    });
  });
});

describe('tabMenuCandidatesOf', () => {
  it.each<[string, readonly TabOverflowPolicy[], readonly string[]]>([
    [
      'puts Always tabs first, then the removal order, and leaves out Never tabs',
      [
        policy('a', { overflow: 'always' }),
        policy('b'),
        policy('c', { overflow: 'never' }),
        policy('d', { overflowPriority: 5 }),
        policy('e'),
      ],
      ['a', 'd', 'e', 'b'],
    ],
    [
      'ignores the priority of an Always tab',
      [policy('a', { overflow: 'always', overflowPriority: 9 }), policy('b')],
      ['a', 'b'],
    ],
    [
      'keeps several Always tabs in source order',
      [policy('a', { overflow: 'always' }), policy('b'), policy('c', { overflow: 'always' })],
      ['a', 'c', 'b'],
    ],
    [
      'is empty when every tab is a Never tab',
      [policy('a', { overflow: 'never' }), policy('b', { overflow: 'never' })],
      [],
    ],
  ])('%s', (_case, tabs, expected) => {
    expect(tabMenuCandidatesOf(tabs)).toStrictEqual(expected);
  });
});

describe('tabsInMenu', () => {
  const tabs = [{ value: 'a' }, { value: 'b' }, { value: 'c' }, { value: 'd' }];

  it.each<[string, `${TabMenuOrder}`, readonly string[], readonly string[]]>([
    [
      'lists the hidden tabs in source order for the Source menu order',
      'source',
      ['d', 'b'],
      ['b', 'd'],
    ],
    [
      'lists the hidden tabs in removal order for the Removal menu order',
      'removal',
      ['d', 'b'],
      ['d', 'b'],
    ],
    ['lists nothing when nothing is hidden', 'removal', [], []],
  ])('%s', (_case, menuOrder, hidden, expected) => {
    expect(tabsInMenu(tabs, hidden, { menuOrder }).map(tab => tab.value)).toStrictEqual(expected);
  });

  it('throws naming a hidden value the rail does not hold, for the Removal menu order', () => {
    expect(() => tabsInMenu(tabs, ['zzz'], { menuOrder: TabMenuOrder.Removal })).toThrow('"zzz"');
  });
});
