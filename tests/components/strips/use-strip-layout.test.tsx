import type { FC } from 'react';
import { useEffect } from 'react';

import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StripLayoutState } from '../../../src/components/strips/hooks';
import type { StripItemEstimate, StripMetrics } from '../../../src/components/strips/util/estimate';
import type { StripItemProps } from '../../../src/components/strips/util/item-estimates';
import type {
  StripLadder,
  StripLayout,
  StripStretchProps,
} from '../../../src/components/strips/util/layout';
import type { StripOverflowStep, StripSteps } from '../../../src/components/strips/util/steps';

import { useStripLayout } from '../../../src/components/strips/hooks';
import { StripItemWidth } from '../../../src/components/strips/util/item-widths';
import {
  AutoStripLadder,
  LabelledRowStripLayout,
  StripContent,
  StripOrientation,
} from '../../../src/components/strips/util/layout';

const Metrics = {
  charWidthPx: 10,
  countWidthPx: 20,
  iconPx: 16,
  itemEdgePx: 5,
  itemGapPx: 2,
  partGapPx: 4,
  shellEdgePx: 3,
} as const satisfies StripMetrics;

const ItemsWithIcons = [
  { icon: 'icon', label: 'Saved' },
  { icon: 'icon', label: 'Hey' },
] as const satisfies readonly StripItemProps[];

const PlainItems = [
  { label: 'Saved' },
  { label: 'Hey' },
] as const satisfies readonly StripItemProps[];

const LongerItemsWithIcons = [
  { icon: 'icon', label: 'Saved' },
  { icon: 'icon', label: 'Reader' },
] as const satisfies readonly StripItemProps[];

const ValuedItems = [
  { count: 2, icon: 'icon', label: 'Saved', value: 'saved' },
  { label: 'Reader', value: 'reader' },
] as const satisfies readonly StripItemProps[];

type StripLayoutResult = ReturnType<typeof useStripLayout>[0];

const IconsRow = {
  content: StripContent.Icons,
  orientation: StripOrientation.Horizontal,
} as const satisfies StripLayout;

const Sizes = { listWidth: 0, wrapperWidth: 0 };

const ResizeCallbacks = new Set<() => void>();

const ObserveSpy = vi.fn<(element: Element) => void>();

const DisconnectSpy = vi.fn();

class StubResizeObserver {
  private readonly callback: () => void;

  constructor(callback: () => void) {
    this.callback = callback;
    ResizeCallbacks.add(callback);
  }

  disconnect(): void {
    DisconnectSpy();
    ResizeCallbacks.delete(this.callback);
  }

  observe(element: Element): void {
    ObserveSpy(element);
  }
}

const fireResize = (): void => {
  act(() => {
    ResizeCallbacks.forEach(callback => callback());
  });
};

interface TestStripProps {
  readonly isStretchedWhenVertical?: boolean;
  readonly items: readonly StripItemProps[];
  readonly labels?: readonly string[];
  readonly ladder: StripLadder;
  readonly onResult?: (result: StripLayoutResult) => void;
  readonly onState: (state: StripLayoutState) => void;
  readonly widths?: StripItemWidth;
}

const TestStrip: FC<TestStripProps> = ({
  isStretchedWhenVertical = false,
  items,
  labels,
  ladder,
  onResult,
  onState,
  widths = StripItemWidth.Natural,
}) => {
  const [result, attach] = useStripLayout({
    isStretchedWhenVertical,
    items,
    labels,
    ladder,
    metrics: Metrics,
    widths,
  });
  useEffect(() => {
    onState(result.state);
    onResult?.(result);
  });
  return result.state.fitting === null ? (
    <div data-strip-list data-testid='list' />
  ) : (
    <div data-testid='wrapper' ref={attach}>
      <div data-strip-list data-testid='list' />
    </div>
  );
};

interface TestSteppedStripProps {
  readonly itemPaddingFloorPx?: number;
  readonly onState: (state: StripLayoutState) => void;
  readonly steps: ((items: readonly StripItemEstimate[]) => StripSteps) | StripSteps;
  readonly stretchDistribution?: StripStretchProps['stretchDistribution'];
  readonly stretchFrom?: StripStretchProps['stretchFrom'];
}

const TestSteppedStrip: FC<TestSteppedStripProps> = ({
  itemPaddingFloorPx,
  onState,
  steps,
  stretchDistribution,
  stretchFrom,
}) => {
  const [{ state }, attach] = useStripLayout({
    itemPaddingFloorPx,
    items: ItemsWithIcons,
    metrics: Metrics,
    steps: typeof steps === 'function' ? steps : () => steps,
    stretchDistribution,
    stretchFrom,
    widths: StripItemWidth.Natural,
  });
  useEffect(() => {
    onState(state);
  });
  return state.fitting === null ? (
    <div data-strip-list data-testid='list' />
  ) : (
    <div data-testid='wrapper' ref={attach}>
      <div data-strip-list data-testid='list' />
    </div>
  );
};

interface ProbedListWidths {
  readonly natural: number;
  readonly resting: number;
}

const stubProbedListWidths = ({ natural, resting }: ProbedListWidths): boolean[] => {
  const reads: boolean[] = [];
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
    configurable: true,
    get(this: HTMLElement) {
      if (!this.hasAttribute('data-strip-list')) {
        return 0;
      }
      const isProbing =
        screen.queryByTestId('wrapper')?.hasAttribute('data-strip-measuring') === true;
      reads.push(isProbing);
      return isProbing ? natural : resting;
    },
  });
  return reads;
};

const AutoLadderSteps = [
  { layout: AutoStripLadder[0] },
  { layout: AutoStripLadder[1] },
  { layout: AutoStripLadder[2] },
] as const satisfies StripSteps;

const IconsColumn = {
  content: StripContent.Icons,
  orientation: StripOrientation.Vertical,
} as const satisfies StripLayout;

const LabelsColumn = {
  content: StripContent.Labels,
  orientation: StripOrientation.Vertical,
} as const satisfies StripLayout;

const FourSteps = [
  { layout: LabelledRowStripLayout },
  { layout: IconsRow },
  { layout: IconsColumn },
  { layout: LabelsColumn },
] as const satisfies StripSteps;

const HidingOneStep = {
  hidden: ['b'],
  isWrapped: false,
  layout: LabelledRowStripLayout,
  overflow: null,
} as const satisfies StripOverflowStep;

describe('useStripLayout', () => {
  const onState = vi.fn<(state: StripLayoutState) => void>();

  beforeEach(() => {
    onState.mockClear();
    ObserveSpy.mockClear();
    DisconnectSpy.mockClear();
    ResizeCallbacks.clear();
    Sizes.listWidth = 0;
    Sizes.wrapperWidth = 0;
    vi.stubGlobal('ResizeObserver', StubResizeObserver);
    Object.defineProperties(HTMLElement.prototype, {
      clientWidth: {
        configurable: true,
        get: () => Sizes.wrapperWidth,
      },
      scrollWidth: {
        configurable: true,
        get(this: HTMLElement) {
          return this.hasAttribute('data-strip-list') ? Sizes.listWidth : 0;
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollWidth');
  });

  it('returns a single layout with no fitting', () => {
    render(<TestStrip items={ItemsWithIcons} ladder={LabelledRowStripLayout} onState={onState} />);
    expect(onState.mock.lastCall?.[0]).toStrictEqual({
      fitting: null,
      layout: LabelledRowStripLayout,
    });
  });

  it('returns a one-step ladder as its only layout with no fitting', () => {
    render(<TestStrip items={ItemsWithIcons} ladder={[IconsRow]} onState={onState} />);
    expect(onState.mock.lastCall?.[0]).toStrictEqual({ fitting: null, layout: IconsRow });
  });

  it('settles on the first layout when the ladder collapses to one step without icons', () => {
    render(
      <TestStrip
        items={PlainItems}
        ladder={[LabelledRowStripLayout, IconsRow]}
        onState={onState}
      />,
    );
    expect(onState.mock.lastCall?.[0]).toStrictEqual({
      fitting: null,
      layout: LabelledRowStripLayout,
    });
  });

  it('returns a fitting and no layout for a multi-step ladder until it has measured', () => {
    const anyInstance: unknown = expect.any(String);
    const anyStyleSheet: unknown = expect.stringContaining('@container (width < 148px)');
    render(<TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    expect(onState.mock.lastCall?.[0]).toStrictEqual({
      fitting: {
        hasLayoutRules: true,
        instance: anyInstance,
        styleSheet: anyStyleSheet,
      },
      layout: null,
    });
  });

  it('writes layout rules for a single overflow step, which hides tabs without a ladder', () => {
    const anyInstance: unknown = expect.any(String);
    const hidingRule: unknown = expect.stringContaining('[data-strip-item="b"]{display:none}');
    render(<TestSteppedStrip onState={onState} steps={[HidingOneStep]} />);
    expect(onState.mock.lastCall?.[0]).toStrictEqual({
      fitting: { hasLayoutRules: true, instance: anyInstance, styleSheet: hidingRule },
      layout: LabelledRowStripLayout,
    });
  });

  it('writes the stretch rule alone for a single ladder step given a stretch width', () => {
    render(
      <TestSteppedStrip
        onState={onState}
        steps={[{ layout: LabelledRowStripLayout }]}
        stretchFrom={480}
      />,
    );
    const fitting = onState.mock.lastCall?.[0]?.fitting;
    expect(fitting?.hasLayoutRules).toBe(false);
    expect(fitting?.styleSheet).toContain('@container (width >= 480px)');
    expect(fitting?.styleSheet).not.toContain('data-strip-label');
    expect(onState.mock.lastCall?.[0]?.layout).toStrictEqual(LabelledRowStripLayout);
  });

  it.each<['equal' | 'natural' | undefined, string]>([
    [undefined, '[data-strip-list]>*{flex-grow:1}'],
    ['natural', '[data-strip-list]>*{flex-grow:1}'],
    ['equal', '[data-strip-list]>*{flex:1 1 0;min-width:max-content}'],
  ])('writes the %s stretch distribution into the sheet', (stretchDistribution, rule) => {
    render(
      <TestSteppedStrip
        onState={onState}
        steps={[{ layout: LabelledRowStripLayout }]}
        stretchDistribution={stretchDistribution}
        stretchFrom={480}
      />,
    );
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain(rule);
  });

  it('returns no fitting for a single ladder step given no stretch width', () => {
    render(<TestSteppedStrip onState={onState} steps={[{ layout: LabelledRowStripLayout }]} />);
    expect(onState.mock.lastCall?.[0]?.fitting).toBeNull();
  });

  it('adds the stretch rule after the steps of a multi-step ladder', () => {
    Sizes.wrapperWidth = 0;
    render(<TestSteppedStrip onState={onState} steps={AutoLadderSteps} stretchFrom={480} />);
    const fitting = onState.mock.lastCall?.[0]?.fitting;
    expect(fitting?.hasLayoutRules).toBe(true);
    expect(fitting?.styleSheet).toContain('@container (width < 148px)');
    expect(fitting?.styleSheet).toContain('@container (width >= 480px)');
  });

  it('records the natural width of a strip stretched to its container, through a probe', () => {
    Sizes.wrapperWidth = 600;
    const reads = stubProbedListWidths({ natural: 300, resting: 580 });
    render(<TestSteppedStrip onState={onState} steps={AutoLadderSteps} stretchFrom={480} />);
    fireResize();
    const sheet = onState.mock.lastCall?.[0]?.fitting?.styleSheet;
    expect(sheet).toContain('@container (width < 300px)');
    expect(sheet).not.toContain('width < 580px');
    expect(reads.at(-1)).toBe(true);
  });

  it('sets the measuring attribute on the frame for the read only', () => {
    Sizes.wrapperWidth = 600;
    const reads = stubProbedListWidths({ natural: 300, resting: 580 });
    render(<TestSteppedStrip onState={onState} steps={AutoLadderSteps} stretchFrom={480} />);
    fireResize();
    expect(reads).toContain(true);
    expect(reads).not.toContain(false);
    expect(screen.getByTestId('wrapper')).not.toHaveAttribute('data-strip-measuring');
  });

  it('scales an unmeasured step by the ratio of the nearest measured step', () => {
    Sizes.wrapperWidth = 500;
    Sizes.listWidth = 200;
    render(<TestSteppedStrip onState={onState} steps={FourSteps} />);
    fireResize();
    Sizes.wrapperWidth = 100;
    Sizes.listWidth = 40;
    fireResize();
    const sheet = onState.mock.lastCall?.[0]?.fitting?.styleSheet;
    expect(sheet).toContain('@container (width < 22px)');
    expect(sheet).not.toContain('@container (width < 44px)');
  });

  it('keeps the nearer measured step when a farther one comes after it', () => {
    Sizes.wrapperWidth = 500;
    Sizes.listWidth = 200;
    render(<TestSteppedStrip onState={onState} steps={FourSteps} />);
    fireResize();
    Sizes.wrapperWidth = 30;
    Sizes.listWidth = 50;
    fireResize();
    const sheet = onState.mock.lastCall?.[0]?.fitting?.styleSheet;
    expect(sheet).toContain('@container (width < 82px)');
    expect(sheet).toContain('@container (width < 19px)');
  });

  it('probes the natural width only below the first step width at the compression point', () => {
    Sizes.wrapperWidth = 100;
    const reads = stubProbedListWidths({ natural: 90, resting: 100 });
    render(
      <TestSteppedStrip onState={onState} steps={AutoLadderSteps} stretchFrom='compression' />,
    );
    fireResize();
    expect(reads).toContain(true);
    expect(reads).not.toContain(false);
  });

  it('reads the width as it stands once the container is wide enough for the first step', () => {
    Sizes.wrapperWidth = 500;
    const reads = stubProbedListWidths({ natural: 999, resting: 200 });
    render(
      <TestSteppedStrip onState={onState} steps={AutoLadderSteps} stretchFrom='compression' />,
    );
    fireResize();
    expect(reads).not.toContain(true);
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 200px)');
  });

  it('writes a stretch block into the sheet for the compression point', () => {
    render(
      <TestSteppedStrip onState={onState} steps={AutoLadderSteps} stretchFrom='compression' />,
    );
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain(
      ':not([data-strip-measuring]) [data-strip-list]{width:100%}',
    );
  });

  it('carries the padding floor into the stretch block of a stretch-only strip', () => {
    render(
      <TestSteppedStrip
        itemPaddingFloorPx={4}
        onState={onState}
        steps={[{ layout: LabelledRowStripLayout }]}
        stretchFrom={480}
      />,
    );
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('padding-inline:4px');
  });

  it('reads the width as it stands below the stretch width, with no probe', () => {
    Sizes.wrapperWidth = 300;
    const reads = stubProbedListWidths({ natural: 999, resting: 200 });
    render(<TestSteppedStrip onState={onState} steps={AutoLadderSteps} stretchFrom={480} />);
    fireResize();
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 200px)');
    expect(reads).not.toContain(true);
  });

  it('reads the width as it stands for a strip given no stretch width, with no probe', () => {
    Sizes.wrapperWidth = 600;
    const reads = stubProbedListWidths({ natural: 999, resting: 200 });
    render(<TestSteppedStrip onState={onState} steps={AutoLadderSteps} />);
    fireResize();
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 200px)');
    expect(reads).not.toContain(true);
  });

  it('observes the wrapper and the list', () => {
    render(<TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    expect(
      ObserveSpy.mock.calls.map(([element]) => element.getAttribute('data-testid')),
    ).toStrictEqual(['wrapper', 'list']);
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(
      <TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />,
    );

    unmount();
    expect(DisconnectSpy).toHaveBeenCalledTimes(1);
  });

  it('replaces the estimate of the active step with the measured width', () => {
    Sizes.wrapperWidth = 500;
    Sizes.listWidth = 200;
    render(<TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    fireResize();
    expect(onState.mock.lastCall?.[0]?.layout).toStrictEqual(LabelledRowStripLayout);
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 200px)');
  });

  it('scales the other steps by the same ratio as the measured one', () => {
    Sizes.wrapperWidth = 500;
    Sizes.listWidth = 200;
    render(<TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    fireResize();
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 82px)');
  });

  it('reports the step the wrapper width selects once measured', () => {
    Sizes.wrapperWidth = 100;
    Sizes.listWidth = 40;
    render(<TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    fireResize();
    expect(onState.mock.lastCall?.[0]?.layout).toStrictEqual(IconsRow);
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 99px)');
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 40px)');
  });

  it('does not record the width of a stretched column, so other steps keep their estimates', () => {
    Sizes.wrapperWidth = 0;
    Sizes.listWidth = 50;
    render(
      <TestStrip
        isStretchedWhenVertical
        items={ItemsWithIcons}
        ladder={AutoStripLadder}
        onState={onState}
      />,
    );
    fireResize();
    expect(onState.mock.lastCall?.[0]?.layout).toStrictEqual(AutoStripLadder[2]);
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 148px)');
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 60px)');
  });

  it('keeps the layout without re-rendering when a resize measures nothing new', () => {
    Sizes.wrapperWidth = 500;
    Sizes.listWidth = 200;
    render(<TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    fireResize();
    const callsAfterFirstMeasurement = onState.mock.calls.length;
    fireResize();
    expect(onState).toHaveBeenCalledTimes(callsAfterFirstMeasurement);
    expect(onState.mock.lastCall?.[0]?.layout).toStrictEqual(LabelledRowStripLayout);
  });

  it('re-measures when the list width changes at the same step', () => {
    Sizes.wrapperWidth = 500;
    Sizes.listWidth = 200;
    render(<TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    fireResize();
    Sizes.listWidth = 240;
    fireResize();
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).toContain('@container (width < 240px)');
  });

  it('forgets the measured step when the ladder changes under the same items', () => {
    Sizes.wrapperWidth = 0;
    Sizes.listWidth = 50;
    const { rerender } = render(
      <TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />,
    );

    fireResize();
    expect(onState.mock.lastCall?.[0]?.layout).toStrictEqual(AutoStripLadder[2]);
    rerender(
      <TestStrip
        items={ItemsWithIcons}
        ladder={[LabelledRowStripLayout, IconsRow]}
        onState={onState}
      />,
    );
    expect(onState.mock.lastCall?.[0]?.layout).toBeNull();
  });

  it('measures against the new ladder after it changes', () => {
    Sizes.wrapperWidth = 0;
    Sizes.listWidth = 50;
    const { rerender } = render(
      <TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />,
    );

    fireResize();
    rerender(
      <TestStrip
        items={ItemsWithIcons}
        ladder={[LabelledRowStripLayout, IconsRow]}
        onState={onState}
      />,
    );
    fireResize();
    expect(onState.mock.lastCall?.[0]?.layout).toStrictEqual(IconsRow);
  });

  it('discards the measurement when the items change', () => {
    Sizes.wrapperWidth = 500;
    Sizes.listWidth = 200;
    const { rerender } = render(
      <TestStrip items={ItemsWithIcons} ladder={AutoStripLadder} onState={onState} />,
    );

    fireResize();
    rerender(<TestStrip items={LongerItemsWithIcons} ladder={AutoStripLadder} onState={onState} />);
    expect(onState.mock.lastCall?.[0]?.layout).toBeNull();
    expect(onState.mock.lastCall?.[0]?.fitting?.styleSheet).not.toContain('width < 200px');
  });

  describe('the layout it derives from its items', () => {
    const onResult = vi.fn<(result: StripLayoutResult) => void>();

    beforeEach(() => {
      onResult.mockClear();
    });

    it.each<[string, StripItemWidth, boolean, number | undefined]>([
      ['natural', StripItemWidth.Natural, false, undefined],
      ['equal', StripItemWidth.Equal, true, undefined],
      ['optimized', StripItemWidth.Optimized, false, 6],
    ])(
      'reports isEqual and longestLabelLength for %s widths',
      (_mode, widths, isEqual, longest) => {
        render(
          <TestStrip
            items={ValuedItems}
            ladder={LabelledRowStripLayout}
            onResult={onResult}
            onState={onState}
            widths={widths}
          />,
        );
        expect(onResult.mock.lastCall?.[0]).toStrictEqual(
          expect.objectContaining({ isEqual, longestLabelLength: longest }),
        );
      },
    );

    it.each<[string, StripLadder, boolean]>([
      ['an icons layout', IconsRow, true],
      ['a labelled layout', LabelledRowStripLayout, false],
      ['a ladder that has not been measured', AutoStripLadder, false],
    ])('reports isIconOnly for %s', (_case, ladder, isIconOnly) => {
      render(
        <TestStrip items={ItemsWithIcons} ladder={ladder} onResult={onResult} onState={onState} />,
      );
      expect(onResult.mock.lastCall?.[0].isIconOnly).toBe(isIconOnly);
    });

    it('estimates each item from its own icon, count, label and value', () => {
      render(
        <TestStrip
          items={ValuedItems}
          ladder={LabelledRowStripLayout}
          onResult={onResult}
          onState={onState}
        />,
      );
      expect(onResult.mock.lastCall?.[0].estimates).toStrictEqual([
        { hasCount: true, hasIcon: true, labelLength: 5, value: 'saved' },
        { hasCount: false, hasIcon: false, labelLength: 6, value: 'reader' },
      ]);
    });

    it('maps only the string labels of items that carry a value', () => {
      render(
        <TestStrip
          items={[
            { label: 'Saved', value: 'saved' },
            { label: <span>Reader</span>, value: 'reader' },
            { label: 'Orphan' },
          ]}
          ladder={LabelledRowStripLayout}
          onResult={onResult}
          onState={onState}
        />,
      );
      expect(onResult.mock.lastCall?.[0].labelsByValue).toStrictEqual(
        new Map([['saved', 'Saved']]),
      );
    });

    it('gives an element label no estimate length and no share of the longest label', () => {
      render(
        <TestStrip
          items={[
            { label: 'Hi', value: 'hi' },
            { label: <span>A much longer element</span>, value: 'long' },
          ]}
          ladder={LabelledRowStripLayout}
          onResult={onResult}
          onState={onState}
          widths={StripItemWidth.Optimized}
        />,
      );
      expect(onResult.mock.lastCall?.[0].estimates.map(item => item.labelLength)).toStrictEqual([
        2, 0,
      ]);
      expect(onResult.mock.lastCall?.[0].longestLabelLength).toBe(2);
    });

    it('reads a listed label ahead of the label on the item', () => {
      render(
        <TestStrip
          items={ValuedItems}
          labels={['Listed', 'Other']}
          ladder={LabelledRowStripLayout}
          onResult={onResult}
          onState={onState}
        />,
      );
      expect(onResult.mock.lastCall?.[0].labelsByValue).toStrictEqual(
        new Map([
          ['saved', 'Listed'],
          ['reader', 'Other'],
        ]),
      );
    });

    it('hands the steps function the estimates derived from the items', () => {
      const steps = vi.fn<(items: readonly StripItemEstimate[]) => StripSteps>(() => [
        { layout: LabelledRowStripLayout },
      ]);
      render(<TestSteppedStrip onState={onState} steps={steps} />);
      expect(steps.mock.lastCall?.[0]).toStrictEqual([
        { hasCount: false, hasIcon: true, labelLength: 5 },
        { hasCount: false, hasIcon: true, labelLength: 3 },
      ]);
    });
  });
});
