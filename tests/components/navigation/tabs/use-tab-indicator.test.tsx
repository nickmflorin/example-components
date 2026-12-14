import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TabDefinitions } from '../../../../src/components/navigation/tabs/types';

import { useTabIndicator } from '../../../../src/components/navigation/tabs/hooks/use-tab-indicator';
import { Tabs } from '../../../../src/components/navigation/tabs/Tabs';
import {
  fireResize,
  stubResizeObserver,
  stubTabLayout,
  TabLayout,
} from '../../../../src/components/navigation/tabs/tests/fixtures';

const Definitions: TabDefinitions = [
  { href: '#saved', label: 'Saved', value: 'saved' },
  { href: '#reading', label: 'Reading', value: 'reading' },
  { href: '#artifacts', label: 'Artifacts', value: 'artifacts' },
  { href: '#documents', label: 'Documents', value: 'documents' },
  { href: '#highlights', label: 'Highlights', value: 'highlights' },
];

const SlideTransitionClass = 'motion-safe:transition-[left,top,width]';

const readIndicator = (): HTMLElement | null =>
  screen.queryByRole('presentation', { hidden: true });

describe('useTabIndicator', () => {
  beforeAll(() => {
    stubTabLayout();
  });

  beforeEach(() => {
    stubResizeObserver();
    TabLayout.clear();
    TabLayout.set('saved', { left: 4, width: 100 });
    TabLayout.set('reading', { left: 104, width: 120 });
    TabLayout.set('artifacts', { left: 224, width: 130 });
    TabLayout.set('documents', { left: 354, width: 140 });
    TabLayout.set('highlights', { left: 494, width: 120 });
  });

  it('places itself over the active tab and does not animate into its first position', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    expect(readIndicator()).toHaveStyle({
      height: '32px',
      left: '4px',
      top: '4px',
      width: '100px',
    });
    expect(readIndicator()).not.toHaveClass(SlideTransitionClass);
  });

  it('slides to a tab within the animation distance', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Artifacts' }));
    expect(readIndicator()).toHaveStyle({ left: '224px', width: '130px' });
    expect(readIndicator()).toHaveClass(SlideTransitionClass);
  });

  it('slides across three positions, which is as far as it travels by default', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Documents' }));
    expect(readIndicator()).toHaveStyle({ left: '354px' });
    expect(readIndicator()).toHaveClass(SlideTransitionClass);
  });

  it('snaps to a tab further away than the animation distance', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Highlights' }));
    expect(readIndicator()).toHaveStyle({ left: '494px' });
    expect(readIndicator()).not.toHaveClass(SlideTransitionClass);
  });

  it('honors a shorter animation distance from the caller', () => {
    render(<Tabs aria-label='Library sections' maxSlideAnimationDistance={0} tabs={Definitions} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Reading' }));
    expect(readIndicator()).not.toHaveClass(SlideTransitionClass);
  });

  it('remeasures when the rail or one of its tabs changes size', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    TabLayout.set('saved', { left: 8, width: 64 });
    act(() => fireResize());
    expect(readIndicator()).toHaveStyle({ left: '8px', width: '64px' });
    expect(readIndicator()).not.toHaveClass(SlideTransitionClass);
  });

  it('snaps a remeasurement even when the move before it slid', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Reading' }));
    expect(readIndicator()).toHaveClass(SlideTransitionClass);

    TabLayout.set('reading', { left: 110, width: 96 });
    act(() => fireResize());
    expect(readIndicator()).toHaveStyle({ left: '110px', width: '96px' });
    expect(readIndicator()).not.toHaveClass(SlideTransitionClass);
  });

  it('stops observing once the rail unmounts', () => {
    const { unmount } = render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    unmount();
    TabLayout.set('saved', { left: 8, width: 64 });
    act(() => fireResize());
    expect(readIndicator()).toBeNull();
  });

  it('measures and observes nothing at all when the rail turns the indicator off', () => {
    render(<Tabs aria-label='Library sections' isSlideAnimationDisabled tabs={Definitions} />);
    expect(readIndicator()).toBeNull();

    TabLayout.set('saved', { left: 8, width: 64 });
    act(() => fireResize());
    expect(readIndicator()).toBeNull();
  });

  it('renders no indicator while the active value belongs to no tab on the rail', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} value='sessions' />);
    expect(readIndicator()).toBeNull();
  });
});

interface IndicatorProps {
  readonly activeValue: null | string;
  readonly isReady: boolean;
}

const buildList = (): HTMLElement => {
  const list = document.createElement('div');
  Definitions.forEach(({ value }) => {
    const tab = document.createElement('button');
    tab.dataset.slot = 'tab';
    tab.dataset.value = value;
    list.append(tab);
  });
  return list;
};

describe('useTabIndicator readiness', () => {
  let observerCount = 0;
  let list: HTMLElement;

  const renderIndicator = (initialProps: IndicatorProps) =>
    renderHook(
      (props: IndicatorProps) =>
        useTabIndicator({
          ...props,
          isSlideAnimationDisabled: false,
          list,
          maxSlideAnimationDistance: 3,
        }),
      { initialProps },
    );

  beforeAll(() => {
    stubTabLayout();
  });

  beforeEach(() => {
    observerCount = 0;
    Object.defineProperty(window, 'ResizeObserver', {
      configurable: true,
      value: class {
        constructor() {
          observerCount += 1;
        }

        disconnect(): void {
          return undefined;
        }

        observe(): void {
          return undefined;
        }
      },
      writable: true,
    });
    TabLayout.clear();
    TabLayout.set('saved', { left: 4, width: 100 });
    TabLayout.set('reading', { left: 104, width: 120 });
    list = buildList();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null, observes nothing and measures nothing until the rail is ready', () => {
    const measured = vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get');
    const { result } = renderIndicator({ activeValue: 'saved', isReady: false });
    expect(result.current).toBeNull();
    expect(observerCount).toBe(0);
    expect(measured).not.toHaveBeenCalled();
  });

  it('places the indicator over the active tab once the rail becomes ready', () => {
    const { rerender, result } = renderIndicator({ activeValue: 'saved', isReady: false });
    rerender({ activeValue: 'saved', isReady: true });
    expect(result.current).toStrictEqual({
      height: 32,
      isSliding: false,
      left: 4,
      top: 4,
      width: 100,
    });
    expect(observerCount).toBe(1);
  });

  it('keeps its placement when the rail stops being ready, and still slides a later move', () => {
    const { rerender, result } = renderIndicator({ activeValue: 'saved', isReady: true });
    rerender({ activeValue: 'saved', isReady: false });
    expect(result.current).toStrictEqual(expect.objectContaining({ left: 4, width: 100 }));

    rerender({ activeValue: 'reading', isReady: false });
    expect(result.current).toStrictEqual(
      expect.objectContaining({ isSliding: true, left: 104, width: 120 }),
    );
  });
});
