import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { Children, isValidElement, useMemo, useState } from 'react';

import { pruneObject } from '@example/lib/primitives';

import type { TabOverflowPolicy } from './overflow';
import type {
  TabDefinition,
  TabDefinitions,
  TabMenuEntry,
  TabSelectHandler,
  TabsOverflow,
} from './types';
import type { StripItemEstimate, StripMetrics } from '../../strips/util/estimate';
import type { StripLayoutProps, StripStretchProps } from '../../strips/util/layout';

import { cn } from '../../../lib';
import { useStripLayout } from '../../strips/hooks';
import { StripFrame } from '../../strips/StripFrame';
import { StripShell } from '../../strips/StripShell';
import { stripListClasses } from '../../strips/util/classes';
import { StripItemWidth } from '../../strips/util/item-widths';
import {
  LabelledRowStripLayout,
  StripContent,
  StripFallback,
  StripOrientation,
} from '../../strips/util/layout';
import { useActiveValue } from '../hooks/use-active-value';

import { TabsContext } from './context';
import { useTabIndicator } from './hooks/use-tab-indicator';
import { useTabKeyboardNavigation } from './hooks/use-tab-keyboard-navigation';
import { tabMenuCandidatesOf, tabOverflowSteps, tabsInMenu } from './overflow';
import { Tab } from './Tab';
import { TabCollapsedMenu } from './TabCollapsedMenu';
import { TabIndicator } from './TabIndicator';
import { TabOverflowMenu } from './TabOverflowMenu';
import { TabIconPlacement, TabIconPlacements, TabMenuOrder, TabOverflow } from './types';

/**
 * Defines how many positions the indicator may travel before a move snaps instead of sliding.
 *
 * Three is the width at which the travel still reads as the indicator moving between tabs; past it
 * the indicator crosses most of the rail and reads as a smear.
 */
const DefaultMaxSlideAnimationDistance = 3;

const TabMetrics = {
  charWidthPx: 8.2,
  countWidthPx: 16,
  iconPx: 16,
  itemBorderPx: 1,
  itemEdgePx: 17,
  itemGapPx: 5,
  partGapPx: 8,
  shellEdgePx: 5,
} as const satisfies StripMetrics;

const CompactTabMetrics = {
  ...TabMetrics,
  itemEdgePx: 13,
} as const satisfies StripMetrics;

const TabItemPaddingFloorPx = 8;

const TabItemPaddings: readonly number[] = [12, 10, TabItemPaddingFloorPx];

const CompactTabItemPaddings: readonly number[] = [10, TabItemPaddingFloorPx];

const DefaultOverflowContents = [StripContent.Labels] as const satisfies readonly [
  StripContent,
  ...StripContent[],
];

const hasStringValueAndLabel = (props: unknown): props is TabDefinition =>
  typeof props === 'object' &&
  props !== null &&
  'value' in props &&
  typeof props.value === 'string' &&
  'label' in props &&
  typeof props.label === 'string';

const tabDefinitionsOf = (children: ReactNode): readonly TabDefinition[] =>
  Children.toArray(children).flatMap(child =>
    isValidElement(child) && hasStringValueAndLabel(child.props) ? [child.props] : [],
  );

const tabOverflowPoliciesOf = (
  entries: readonly TabMenuEntry[],
  estimates: readonly StripItemEstimate[],
): readonly TabOverflowPolicy[] =>
  entries.map((tab, index) =>
    pruneObject({
      estimate: estimates[index],
      overflow: tab.overflow ?? TabOverflow.Auto,
      overflowPriority: tab.overflowPriority,
      value: tab.value,
    }),
  );

interface TabsOwnProps<V extends string> {
  /**
   * The tab that is active before the reader has picked one, leaving the rail uncontrolled: every
   * pick after that is the rail's own to remember. The first tab is active when this is omitted.
   */
  readonly defaultValue?: V;
  /**
   * Whether the active tab carries the gold edge.
   *
   * @default true
   */
  readonly isActiveOutlined?: boolean;
  /**
   * Whether the rail renders at its tighter size.
   *
   * @default false
   */
  readonly isCompact?: boolean;
  /**
   * Whether the rail is site navigation rather than a set of tabs over one view.
   *
   * A navigating rail carries no `tablist`/`tab` roles and no roving tabindex: activating one of
   * its items replaces the document, so `aria-current` is what describes it and every item stays in
   * the tab order the way links do. The tab roles are kept for the rail whose items reveal a panel
   * in place, which is what they were written for.
   *
   * @default false
   */
  readonly isNavigation?: boolean;
  /**
   * Whether the rail goes without a moving indicator altogether.
   *
   * The indicator is not rendered and nothing is measured for it, so the rail observes no boxes.
   * The prop turns the indicator off rather than slowing it down: to keep it and stop it
   * travelling, set {@link TabsOwnProps.maxSlideAnimationDistance} to zero instead.
   *
   * @default false
   */
  readonly isSlideAnimationDisabled?: boolean;
  /**
   * The distance, in tab positions, the indicator may travel before the transition snaps instead of
   * sliding.
   *
   * @default 3
   */
  readonly maxSlideAnimationDistance?: number;
  /**
   * The width each tab is drawn at, as a {@link StripItemWidth}.
   *
   * @default 'natural'
   */
  readonly tabWidths?: StripItemWidth;
  /**
   * The tab that is active, making the rail controlled: the consumer owns the value and the rail
   * renders what it is given.
   *
   * A value derived from the URL only settles once the navigation completes, so the rail shows the
   * reader's pick until this catches up, and drops the pick the moment it moves anywhere else.
   */
  readonly value?: V;
}

/**
 * Defines the two ways a rail declares its tabs, so that a consumer cannot supply both.
 *
 * The data form keeps a fixed rail to one expression; the composed form is what a consumer reaches
 * for when a tab needs a wrapper, its own boundary, or a prop no definition carries.
 *
 * Only the data form carries {@link TabSelectHandler}: it is the form in which the rail knows every
 * tab, so it can wire one handler onto each of them and hand back the exact value type the
 * definitions declared. A composed rail's tabs are opaque to it, and each one reports through its
 * own `onSelect` instead.
 */
type TabsContent<V extends string> =
  | { readonly children: ReactNode; readonly onValueChange?: never; readonly tabs?: never }
  | {
      readonly children?: never;
      readonly onValueChange?: TabSelectHandler<V>;
      readonly tabs: TabDefinitions<V>;
    };

type TabsLayoutProps =
  | (StripLayoutProps & { readonly overflow?: never })
  | { readonly isWrapEnabled?: never; readonly layout?: never; readonly overflow: TabsOverflow };

export type TabsProps<V extends string = string> = Omit<
  ComponentProps<'div'>,
  'children' | 'onChange'
> &
  StripStretchProps &
  TabsContent<V> &
  TabsLayoutProps &
  TabsOwnProps<V>;

export const Tabs = <V extends string>({
  children,
  className,
  defaultValue,
  isActiveOutlined = true,
  isCompact = false,
  isNavigation = false,
  isSlideAnimationDisabled = false,
  isWrapEnabled = false,
  layout = LabelledRowStripLayout,
  maxSlideAnimationDistance = DefaultMaxSlideAnimationDistance,
  onValueChange,
  overflow,
  stretchDistribution,
  stretchFrom,
  tabs,
  tabWidths = StripItemWidth.Natural,
  value,
  ...props
}: TabsProps<V>): ReactElement => {
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const entries = useMemo(
    (): readonly TabMenuEntry[] =>
      tabs === undefined
        ? tabDefinitionsOf(children).map(tab => ({
            ...tab,
            onSelect: () => tab.onSelect?.(tab.value),
          }))
        : tabs.map(tab => ({
            ...tab,
            onSelect: () => {
              tab.onSelect?.(tab.value);
              onValueChange?.(tab.value);
            },
          })),
    [children, onValueChange, tabs],
  );
  const iconPlacement = overflow?.iconPlacement ?? TabIconPlacement.All;
  const rowItems = useMemo(
    () =>
      TabIconPlacements[iconPlacement].isRowIconVisible
        ? entries
        : entries.map(entry => ({ ...entry, icon: undefined })),
    [entries, iconPlacement],
  );

  /* istanbul ignore if -- Unreachable due to the type constraint on 'tabs' requiring at least one
     element in the array. */
  if (tabs?.length === 0) {
    throw new Error('A <Tabs /> given a `tabs` list must be given at least one tab.');
  }

  const { activeValue, select } = useActiveValue({
    defaultValue: defaultValue ?? tabs?.[0].value,
    value,
  });
  const metrics = isCompact ? CompactTabMetrics : TabMetrics;
  const [
    { estimates, isEqual, isIconOnly, labelsByValue, longestLabelLength, state: strip, step },
    attachFrame,
  ] = useStripLayout(
    overflow === undefined
      ? {
          isStretchedWhenVertical: true,
          itemPaddingFloorPx: TabItemPaddingFloorPx,
          items: rowItems,
          ladder: layout,
          metrics,
          stretchDistribution,
          stretchFrom,
          widths: tabWidths,
        }
      : {
          isStretchedWhenVertical: true,
          itemPaddingFloorPx: TabItemPaddingFloorPx,
          items: rowItems,
          metrics,
          steps: itemEstimates =>
            tabOverflowSteps(tabOverflowPoliciesOf(entries, itemEstimates), {
              activeValue,
              contents: overflow.steps ?? DefaultOverflowContents,
              fallback: overflow.fallback ?? StripFallback.Stack,
              itemPaddings: isCompact ? CompactTabItemPaddings : TabItemPaddings,
              maxVisible: overflow.maxVisible ?? Number.POSITIVE_INFINITY,
              minVisible: overflow.minVisible ?? 1,
              moreLabelLength: overflow.moreLabel.length,
            }),
          stretchDistribution,
          stretchFrom,
          widths: tabWidths,
        },
  );
  const activeEntry = entries.find(tab => tab.value === activeValue);
  const overflowMenu =
    overflow === undefined ? null : (
      <TabOverflowMenu
        active={
          activeEntry === undefined || activeEntry.overflow === TabOverflow.Never
            ? null
            : {
                isInside: step?.hidden?.includes(activeEntry.value) ?? false,
                value: activeEntry.value,
              }
        }
        label={overflow.moreLabel}
        tabs={tabsInMenu(entries, tabMenuCandidatesOf(tabOverflowPoliciesOf(entries, estimates)), {
          menuOrder: overflow.menuOrder ?? TabMenuOrder.Source,
        })}
      />
    );
  const collapsedMenu =
    overflow?.fallback === StripFallback.Menu ? (
      <TabCollapsedMenu label={overflow.moreLabel} tabs={entries} />
    ) : null;
  const placement = useTabIndicator({
    activeValue,
    isReady: step !== null,
    isSlideAnimationDisabled,
    list,
    maxSlideAnimationDistance,
  });
  const handleKeyDown = useTabKeyboardNavigation();

  const hasIndicator = placement !== null;
  const context = useMemo(
    () => ({
      activeValue,
      hasIndicator,
      iconPlacement,
      isActiveOutlined,
      isCompact,
      isEqual,
      isIconOnly,
      isNavigation,
      labelsByValue,
      longestLabelLength,
      select,
    }),
    [
      activeValue,
      hasIndicator,
      iconPlacement,
      isActiveOutlined,
      isCompact,
      isEqual,
      isIconOnly,
      isNavigation,
      labelsByValue,
      longestLabelLength,
      select,
    ],
  );
  return (
    <TabsContext value={context}>
      <StripFrame attach={attachFrame} fitting={strip.fitting}>
        <StripShell
          {...props}
          aria-orientation={
            !isNavigation && strip.layout?.orientation === StripOrientation.Vertical
              ? 'vertical'
              : undefined
          }
          className={cn(
            'relative gap-[5px]',
            stripListClasses(strip, { isWrapEnabled }),
            isEqual ? 'flex w-full' : 'inline-flex',
            '[&>[data-strip-item]:nth-child(1_of_[data-strip-item])]:before:hidden',
            '[&>[data-state=active]+*]:before:hidden [&>:hover+*]:before:hidden',
            {
              '[&>*]:before:hidden':
                strip.fitting?.hasLayoutRules !== true &&
                (isWrapEnabled || strip.layout?.orientation === StripOrientation.Vertical),
              'w-full':
                strip.fitting?.hasLayoutRules !== true &&
                strip.layout?.orientation === StripOrientation.Vertical,
            },
            className,
          )}
          data-slot='tabs'
          data-strip-list
          /* A navigating rail binds no arrow keys: its items are links in the tab order. */
          onKeyDown={isNavigation ? undefined : handleKeyDown}
          ref={setList}
          role={isNavigation ? undefined : 'tablist'}
          tabIndex={isNavigation ? undefined : -1}
        >
          {placement === null ? null : (
            <TabIndicator isOutlined={isActiveOutlined} placement={placement} />
          )}
          {tabs === undefined
            ? children
            : tabs.map(tab => (
                <Tab
                  key={tab.value}
                  {...tab}
                  onSelect={selected => {
                    tab.onSelect?.(selected);
                    onValueChange?.(selected);
                  }}
                />
              ))}
          {overflowMenu}
          {collapsedMenu}
        </StripShell>
      </StripFrame>
    </TabsContext>
  );
};
