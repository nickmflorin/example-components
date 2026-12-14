import { pruneObject } from '@example/lib/primitives';

import type { TabMenuOrder, TabOverflow } from './types';
import type { StripItemEstimate } from '../../strips/util/estimate';
import type { StripFallback, StripLayout } from '../../strips/util/layout';
import type { StripOverflowStep, StripSteps } from '../../strips/util/steps';

import { StripContent, StripOrientation } from '../../strips/util/layout';

export interface TabOverflowPolicy {
  readonly estimate: StripItemEstimate;
  readonly overflow: `${TabOverflow}`;
  readonly overflowPriority?: number;
  readonly value: string;
}

export interface TabOverflowStepsOptions {
  readonly activeValue: null | string;
  readonly contents: readonly [StripContent, ...StripContent[]];
  readonly fallback: `${StripFallback}`;
  readonly itemPaddings?: readonly number[];
  readonly maxVisible: number;
  readonly minVisible: number;
  readonly moreLabelLength: number;
}

const NoItemPaddings: readonly number[] = [];

interface TabOverflowStepShape {
  readonly isWrapped: boolean;
  readonly itemPaddingPx: number | undefined;
  readonly layout: StripLayout;
  readonly removedCount: number;
}

const tabRemovalOrderOf = (tabs: readonly TabOverflowPolicy[]): readonly string[] => {
  const automatic = tabs.filter(tab => tab.overflow === 'auto');
  return [
    ...automatic
      .flatMap(tab =>
        tab.overflowPriority === undefined
          ? []
          : [{ priority: tab.overflowPriority, value: tab.value }],
      )
      .toSorted((first, second) => second.priority - first.priority)
      .map(tab => tab.value),
    ...automatic
      .flatMap(tab => (tab.overflowPriority === undefined ? [tab.value] : []))
      .toReversed(),
  ];
};

/**
 * Lists the tabs that could ever leave the row, always-in-More tabs first and then the removal
 * order.
 *
 * The menu holds every one of them in a fixed order, so its contents never depend on a measurement
 * that has not happened yet.
 */
export const tabMenuCandidatesOf = (tabs: readonly TabOverflowPolicy[]): readonly string[] => [
  ...tabs.flatMap(tab => (tab.overflow === 'always' ? [tab.value] : [])),
  ...tabRemovalOrderOf(tabs),
];

const rangeOf = (from: number, to: number): readonly number[] =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_unused, offset) => from + offset);

/**
 * Builds the ordered steps a rail tries when its tabs do not fit, from tightening item padding to
 * moving tabs into More and the fallbacks.
 *
 * The More trigger is estimated at the widest of More and every label that can land in the menu, on
 * every step, to match its fixed real width.
 */
export const tabOverflowSteps = (
  tabs: readonly TabOverflowPolicy[],
  options: TabOverflowStepsOptions,
): StripSteps => {
  const pinned = tabs.flatMap(tab => (tab.overflow === 'always' ? [tab.value] : []));
  const removal = tabRemovalOrderOf(tabs);
  const inlineCount = tabs.length - pinned.length;
  const fewest = Math.min(removal.length, Math.max(0, inlineCount - options.maxVisible));
  const most = Math.max(fewest, Math.min(removal.length, inlineCount - options.minVisible));
  const moreTriggerLabelLength = Math.max(
    options.moreLabelLength,
    ...tabs.flatMap((tab): readonly number[] => {
      switch (tab.overflow) {
        case 'always':
        case 'auto':
          return [tab.estimate.labelLength];
        case 'never':
          return [];
      }
    }),
  );
  const hasIconOnEveryInlineTab = tabs.every(
    tab => tab.overflow === 'always' || tab.estimate.hasIcon,
  );

  const itemPaddings = options.itemPaddings ?? NoItemPaddings;
  const tightestPaddingPx = itemPaddings.at(-1);

  const stepOf = ({ isWrapped, itemPaddingPx, layout, removedCount }: TabOverflowStepShape) => {
    const hidden = [...pinned, ...removal.slice(0, removedCount)];
    return {
      hidden,
      isWrapped,
      ...pruneObject({ itemPaddingPx }),
      layout,
      overflow:
        hidden.length === 0
          ? null
          : {
              estimate: { hasCount: false, hasIcon: true, labelLength: moreTriggerLabelLength },
              isActiveInside: options.activeValue !== null && hidden.includes(options.activeValue),
            },
    } satisfies StripOverflowStep;
  };

  const fallbackOf = (fallback: `${StripFallback}`): StripOverflowStep => {
    switch (fallback) {
      case 'menu':
        return {
          hidden: tabs.map(tab => tab.value),
          isCollapsed: true,
          isWrapped: false,
          layout: { content: StripContent.Labels, orientation: StripOrientation.Horizontal },
          overflow: {
            estimate: {
              hasCount: false,
              hasIcon: true,
              labelLength: Math.max(
                options.moreLabelLength,
                ...tabs.map(tab => tab.estimate.labelLength),
              ),
            },
            isActiveInside: options.activeValue !== null,
          },
        };
      case 'stack':
        return stepOf({
          isWrapped: false,
          itemPaddingPx: tightestPaddingPx,
          layout: { content: StripContent.Labels, orientation: StripOrientation.Vertical },
          removedCount: fewest,
        });
      case 'wrap':
        return stepOf({
          isWrapped: true,
          itemPaddingPx: tightestPaddingPx,
          layout: { content: StripContent.Labels, orientation: StripOrientation.Horizontal },
          removedCount: fewest,
        });
    }
  };

  const rows = [...new Set(options.contents)]
    .filter(content => content !== StripContent.Icons || hasIconOnEveryInlineTab)
    .flatMap(content => {
      const layout = { content, orientation: StripOrientation.Horizontal };
      return [
        stepOf({ isWrapped: false, itemPaddingPx: undefined, layout, removedCount: fewest }),
        ...itemPaddings.map(itemPaddingPx =>
          stepOf({ isWrapped: false, itemPaddingPx, layout, removedCount: fewest }),
        ),
        ...rangeOf(fewest + 1, most).map(removedCount =>
          stepOf({ isWrapped: false, itemPaddingPx: tightestPaddingPx, layout, removedCount }),
        ),
      ];
    });
  const fallback = fallbackOf(options.fallback);
  return rows.length === 0 ? [fallback] : [rows[0], ...rows.slice(1), fallback];
};

interface TabsInMenuOptions {
  readonly menuOrder: `${TabMenuOrder}`;
}

/**
 * Lists the tabs the More menu holds, in source or removal order.
 *
 * In removal order, a hidden value the tab list does not hold throws, because the hidden values
 * come from the same tab list, so a miss is a defect.
 */
export const tabsInMenu = <T extends { readonly value: string }>(
  tabs: readonly T[],
  hidden: readonly string[],
  { menuOrder }: TabsInMenuOptions,
): readonly T[] => {
  switch (menuOrder) {
    case 'removal': {
      const tabsByValue = new Map(tabs.map(tab => [tab.value, tab]));
      return hidden.map(value => {
        const tab = tabsByValue.get(value);
        if (tab === undefined) {
          throw new Error(
            `The overflow menu lists the tab "${value}", which the rail does not hold.`,
          );
        }
        return tab;
      });
    }
    case 'source': {
      const inside = new Set(hidden);
      return tabs.filter(tab => inside.has(tab.value));
    }
  }
};
