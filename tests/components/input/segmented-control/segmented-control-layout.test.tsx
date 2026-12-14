import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StripLayout } from '../../../../src/components/strips/util/layout';

import { TooltipProvider } from '../../../../src/components/floating/TooltipProvider';
import { SegmentedControl } from '../../../../src/components/input/segmented-control/SegmentedControl';
import { SegmentedControlButton } from '../../../../src/components/input/segmented-control/SegmentedControlButton';
import {
  AutoStripLadder,
  StripContent,
  StripOrientation,
} from '../../../../src/components/strips/util/layout';

const ResizeCallbacks = new Set<() => void>();

class StubResizeObserver {
  constructor(callback: () => void) {
    ResizeCallbacks.add(callback);
  }

  disconnect(): void {
    return undefined;
  }

  observe(): void {
    return undefined;
  }

  unobserve(): void {
    return undefined;
  }
}

const Sizes = { listWidth: 0, wrapperWidth: 0 };

const IconsRow = {
  content: StripContent.Icons,
  orientation: StripOrientation.Horizontal,
} as const satisfies StripLayout;

const LabelsColumn = {
  content: StripContent.Labels,
  orientation: StripOrientation.Vertical,
} as const satisfies StripLayout;

const SegmentsWithIcons = [
  <SegmentedControlButton icon={<svg />} key='notes' label='Notes' value='notes' />,
  <SegmentedControlButton icon={<svg />} key='sessions' label='Sessions' value='sessions' />,
];

const MixedSegments = [
  <SegmentedControlButton icon={<svg />} key='notes' label='Notes' value='notes' />,
  <SegmentedControlButton key='sessions' label='Sessions' value='sessions' />,
];

describe('SegmentedControl layout', () => {
  beforeEach(() => {
    ResizeCallbacks.clear();
    Sizes.listWidth = 0;
    Sizes.wrapperWidth = 0;
    vi.stubGlobal('ResizeObserver', StubResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollWidth');
  });

  it('fills the width and gives every segment an equal share for equal widths', () => {
    render(
      <SegmentedControl aria-label='Items shown' segmentWidths='equal'>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(screen.getByRole('group')).toHaveClass('flex', 'w-full');
    expect(screen.getByRole('group')).not.toHaveClass('inline-flex');
    screen.getAllByRole('button').forEach(segment => {
      expect(segment).toHaveClass('basis-0');
    });
  });

  it('keeps the segments at their natural width by default', () => {
    render(<SegmentedControl aria-label='Items shown'>{SegmentsWithIcons}</SegmentedControl>);
    expect(screen.getByRole('group')).toHaveClass('inline-flex', 'flex-nowrap');
    expect(screen.getByRole('group')).not.toHaveClass('w-full');
    screen.getAllByRole('button').forEach(segment => {
      expect(segment).not.toHaveClass('basis-0');
    });
  });

  it('wraps only where wrapping is enabled', () => {
    render(
      <SegmentedControl aria-label='Items shown' isWrapEnabled>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(screen.getByRole('group')).toHaveClass('flex-wrap');
  });

  it('hides the labels of an icons layout and keeps each label as the segment name', () => {
    render(
      <SegmentedControl aria-label='Items shown' layout={IconsRow}>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(screen.getByRole('group')).toHaveClass('[&_[data-strip-label]]:sr-only');
    expect(screen.getByRole('button', { name: 'Notes' })).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'Sessions' })).not.toHaveAttribute('title');
  });

  it('shows the label as a tooltip when an icons layout segment is focused', async () => {
    expect.hasAssertions();
    render(
      <SegmentedControl aria-label='Items shown' layout={IconsRow}>
        {SegmentsWithIcons}
      </SegmentedControl>,
      { wrapper: TooltipProvider },
    );
    act(() => screen.getByRole('button', { name: 'Notes' }).focus());
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Notes');
  });

  it('shows no tooltip while the segments show their labels', () => {
    render(<SegmentedControl aria-label='Items shown'>{SegmentsWithIcons}</SegmentedControl>, {
      wrapper: TooltipProvider,
    });
    act(() => screen.getByRole('button', { name: 'Notes' }).focus());
    expect(screen.getByRole('group')).not.toHaveClass('[&_[data-strip-label]]:sr-only');
    expect(screen.getByRole('button', { name: 'Notes' })).not.toHaveAttribute('title');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('falls back to labels when not every segment has an icon', () => {
    render(
      <SegmentedControl aria-label='Items shown' layout={IconsRow}>
        {MixedSegments}
      </SegmentedControl>,
      { wrapper: TooltipProvider },
    );
    act(() => screen.getByRole('button', { name: 'Notes' }).focus());
    expect(screen.getByRole('group')).not.toHaveClass('[&_[data-strip-label]]:sr-only');
    expect(screen.getByRole('button', { name: 'Notes' })).not.toHaveAttribute('title');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('stacks a vertical layout in a column', () => {
    render(
      <SegmentedControl aria-label='Items shown' layout={LabelsColumn}>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(screen.getByRole('group')).toHaveClass('flex-col', 'flex-nowrap');
  });

  it('wraps a ladder in a measured container carrying a container query', () => {
    render(
      <SegmentedControl aria-label='Items shown' layout={AutoStripLadder}>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(document.body).toContainHTML('data-strip-instance=');
    expect(document.body).toHaveTextContent('@container (width <');
  });

  it('grows its segments to fill the container at or above the stretch width', () => {
    render(
      <SegmentedControl aria-label='Items shown' stretchFrom={480}>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(document.body).toContainHTML('data-strip-instance=');
    expect(document.body).toHaveTextContent('@container (width >= 480px)');
  });

  it.each<[string, 'equal' | 'natural' | undefined, string]>([
    ['by default', undefined, '[data-strip-list]>*{flex-grow:1}'],
    ['naturally', 'natural', '[data-strip-list]>*{flex-grow:1}'],
    ['equally', 'equal', '[data-strip-list]>*{flex:1 1 0;min-width:max-content}'],
  ])('shares the stretched width %s among its segments', (_case, stretchDistribution, rule) => {
    render(
      <SegmentedControl
        aria-label='Items shown'
        stretchDistribution={stretchDistribution}
        stretchFrom={480}
      >
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(document.body).toHaveTextContent(rule);
  });

  it('keeps the stretch distribution off the group element', () => {
    render(
      <SegmentedControl aria-label='Items shown' stretchDistribution='equal' stretchFrom={480}>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(screen.getByRole('group')).not.toHaveAttribute('stretchdistribution');
    expect(screen.getByRole('group')).not.toHaveAttribute('stretchDistribution');
    expect(screen.getByRole('group')).not.toHaveAttribute('stretchfrom');
  });

  it('draws the group in the shared strip shell', () => {
    render(<SegmentedControl aria-label='Items shown'>{SegmentsWithIcons}</SegmentedControl>);
    expect(screen.getByRole('group')).toHaveAttribute('data-slot', 'strip-shell');
    expect(screen.getByRole('group')).toHaveClass('rounded-[10px]', 'bg-surface-raised');
  });

  it('writes no stretch rule when it is given no stretch width', () => {
    render(<SegmentedControl aria-label='Items shown'>{SegmentsWithIcons}</SegmentedControl>);
    expect(document.body).not.toHaveTextContent('@container (width >=');
  });

  it('adds the stretch rule after the container queries of a ladder', () => {
    render(
      <SegmentedControl aria-label='Items shown' layout={AutoStripLadder} stretchFrom={480}>
        {SegmentsWithIcons}
      </SegmentedControl>,
    );
    expect(document.body).toHaveTextContent('@container (width <');
    expect(document.body).toHaveTextContent('@container (width >= 480px)');
  });

  it('moves each label into a tooltip once a measured ladder has gone icon-only', async () => {
    expect.hasAssertions();
    Object.defineProperties(HTMLElement.prototype, {
      clientWidth: { configurable: true, get: () => Sizes.wrapperWidth },
      scrollWidth: {
        configurable: true,
        get(this: HTMLElement) {
          return this.hasAttribute('data-strip-list') ? Sizes.listWidth : 0;
        },
      },
    });
    Sizes.wrapperWidth = 100;
    Sizes.listWidth = 70;
    render(
      <SegmentedControl aria-label='Items shown' layout={AutoStripLadder}>
        {SegmentsWithIcons}
      </SegmentedControl>,
      { wrapper: TooltipProvider },
    );
    act(() => screen.getByRole('button', { name: 'Notes' }).focus());
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => {
      ResizeCallbacks.forEach(callback => callback());
    });
    expect(screen.getByRole('button', { name: 'Notes' })).not.toHaveAttribute('title');
    expect(screen.getByRole('button', { name: 'Sessions' })).not.toHaveAttribute('title');
    act(() => screen.getByRole('button', { name: 'Sessions' }).focus());
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Sessions');
  });
});
