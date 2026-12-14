import type { FC } from 'react';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  TabDefinitions,
  TabMenuEntry,
  TabsOverflow,
} from '../../../../src/components/navigation/tabs/types';
import type { StripLayout } from '../../../../src/components/strips/util/layout';

import { TabsContext } from '../../../../src/components/navigation/tabs/context';
import { Tab } from '../../../../src/components/navigation/tabs/Tab';
import { TabOverflowMenu } from '../../../../src/components/navigation/tabs/TabOverflowMenu';
import { Tabs } from '../../../../src/components/navigation/tabs/Tabs';
import {
  AutoStripLadder,
  StripContent,
  StripOrientation,
} from '../../../../src/components/strips/util/layout';

const GridLabelAtTabSize = /class="[^"]*text-\[13px\][^"]*leading-5[^"]*grid[^"]*"/;

const Sizes = { listWidth: 400, wrapperWidth: 0 };

const ResizeCallbacks = new Set<() => void>();

class StubResizeObserver {
  private readonly callback: () => void;

  constructor(callback: () => void) {
    this.callback = callback;
    ResizeCallbacks.add(callback);
  }

  disconnect(): void {
    ResizeCallbacks.delete(this.callback);
  }

  observe(): void {
    return undefined;
  }

  unobserve(): void {
    return undefined;
  }
}

const measureAt = (wrapperWidth: number): void => {
  Sizes.wrapperWidth = wrapperWidth;
  act(() => {
    ResizeCallbacks.forEach(callback => callback());
  });
};

const LabelsColumn = {
  content: StripContent.Labels,
  orientation: StripOrientation.Vertical,
} as const satisfies StripLayout;

const ProfileDefinitions: TabDefinitions = [
  { href: '#overview', label: 'Overview', overflow: 'never', value: 'overview' },
  { href: '#sessions', label: 'Sessions', overflow: 'never', value: 'sessions' },
  { href: '#achievements', label: 'Achievements', value: 'achievements' },
  { href: '#testimonials', label: 'Testimonials', value: 'testimonials' },
  { href: '#publications', label: 'Publications', value: 'publications' },
];

const MoreOverflow = { minVisible: 3, moreLabel: 'More' } as const satisfies TabsOverflow;

interface TestOverflowTabsProps {
  readonly activeValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly overflow: TabsOverflow;
}

const TestOverflowTabs: FC<TestOverflowTabsProps> = ({
  activeValue = 'overview',
  onValueChange,
  overflow,
}) => (
  <Tabs
    aria-label='Profile'
    defaultValue={activeValue}
    isSlideAnimationDisabled
    onValueChange={onValueChange}
    overflow={overflow}
    tabs={ProfileDefinitions}
  />
);

const CompressionStretchBlock = new RegExp(
  [
    String.raw`@container \(width < \d+px\)\{`,
    String.raw`\[data-strip-instance="[^"]*"\]:not\(\[data-strip-measuring\]\) `,
    String.raw`\[data-strip-list\]\{width:100%\}`,
  ].join(''),
);

const StackedFullWidthRule =
  /flex-direction:column;align-items:stretch;(flex-wrap:revert-layer;)?width:100%/;

const hideTabs = (...values: readonly string[]): void => {
  [
    ...screen.queryAllByRole('tab', { hidden: true }),
    ...screen.queryAllByRole('link', { hidden: true }),
  ]
    .filter(tab => values.includes(tab.dataset.stripItem ?? ''))
    .forEach(tab => {
      tab.style.display = 'none';
    });
};

const moreTrigger = (): HTMLElement => {
  const trigger = [
    ...screen.queryAllByRole('tab', { hidden: true }),
    ...screen.queryAllByRole('button', { hidden: true }),
  ].find(item => item.dataset.stripOverflow !== undefined);
  if (trigger === undefined) {
    throw new Error('The rail renders no More trigger.');
  }
  return trigger;
};

const openMore = (): void => {
  fireEvent.keyDown(moreTrigger(), { key: 'Enter' });
};

describe('Tabs overflow', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
  });

  beforeEach(() => {
    ResizeCallbacks.clear();
    vi.stubGlobal('ResizeObserver', StubResizeObserver);
    Object.defineProperties(HTMLElement.prototype, {
      clientWidth: { configurable: true, get: () => Sizes.wrapperWidth },
      scrollWidth: { configurable: true, get: () => Sizes.listWidth },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollWidth');
  });

  describe('the More trigger', () => {
    it('renders after the tabs, labelled with the root label', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      const tabs = screen.getAllByRole('tab', { hidden: true });
      expect(tabs.at(-1)).toHaveTextContent('More');
      expect(tabs.at(-1)).toHaveAttribute('data-strip-overflow');
    });

    it('is drawn inactive and carries no value while the active tab is pinned inline', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      measureAt(500);
      const trigger = moreTrigger();
      expect(trigger).toHaveAttribute('data-state', 'inactive');
      expect(trigger).toHaveAttribute('aria-selected', 'false');
      expect(trigger).not.toHaveAttribute('data-value');
    });

    it('carries the value of an active tab that stays inline, without drawing active', () => {
      render(<TestOverflowTabs activeValue='achievements' overflow={MoreOverflow} />);
      measureAt(500);
      const trigger = moreTrigger();
      expect(trigger).toHaveAttribute('data-state', 'inactive');
      expect(trigger).toHaveAttribute('data-value', 'achievements');
    });

    it('is drawn active, with the active tab value and name, when that tab is in More', () => {
      render(<TestOverflowTabs activeValue='publications' overflow={MoreOverflow} />);
      measureAt(520);
      const trigger = moreTrigger();
      expect(trigger).toHaveAttribute('data-state', 'active');
      expect(trigger).toHaveAttribute('aria-selected', 'true');
      expect(trigger).toHaveAttribute('data-value', 'publications');
      expect(trigger).toHaveTextContent('Publications');
    });

    it('keeps every candidate label in the trigger, so it keeps the width of the widest', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      const trigger = within(moreTrigger());
      for (const label of ['Achievements', 'Testimonials', 'Publications']) {
        expect(trigger.getByText(label)).toHaveAttribute('aria-hidden', 'true');
      }
    });

    it('shows the More label once, and holds the candidate labels invisibly', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      const trigger = within(moreTrigger());
      const label = trigger.getByText('More');
      expect(label).toHaveAttribute('data-strip-overflow-label', 'more');
      expect(label).not.toHaveAttribute('aria-hidden');
      for (const name of ['Achievements', 'Testimonials', 'Publications']) {
        expect(trigger.getByText(name)).toHaveClass('invisible');
      }
    });

    it('stacks its labels tight and ends in a small chevron', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger().innerHTML).toMatch(GridLabelAtTabSize);
      expect(moreTrigger()).toContainHTML('size-3');
    });

    it('takes the one vertical padding every tab takes, at every width', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger()).toHaveClass('py-1.5', 'px-4');
      expect(moreTrigger().className).not.toContain('@max-');
    });

    it('sets its label through the shared tab label', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger().innerHTML).toContain('text-[13px]');
      expect(moreTrigger().innerHTML).toContain('font-semibold');
    });

    it('stays muted with no active tab, and takes the selected color with one', () => {
      const { unmount } = render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger()).toHaveClass('text-muted-foreground');
      unmount();
      render(<TestOverflowTabs activeValue='publications' overflow={MoreOverflow} />);
      measureAt(520);
      expect(moreTrigger()).toHaveClass('text-foreground');
    });

    it('presses in on activation and draws its focus as an inset outline', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger()).toHaveClass(
        '[&:not([aria-haspopup])]:active:translate-y-[0.5px]',
        '[&:not([aria-haspopup])]:active:scale-[0.995]',
        'outline-offset-[-1px]',
        'focused:outline-focus',
      );
      expect(moreTrigger().className).not.toContain('ring-primary/35');
    });

    it('draws the divider every tab draws, hidden on hover and while active', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger()).toHaveClass(
        'before:absolute',
        'before:-left-[3px]',
        'before:w-px',
        'before:bg-border',
        'hover:before:hidden',
        'data-[state=active]:before:hidden',
      );
    });

    it('rests with a transparent outline that focus and an open menu light up', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger()).toHaveClass(
        'outline-1',
        'outline-transparent',
        'focused:outline-focus',
        'aria-expanded:outline-2',
        'aria-expanded:outline-ring',
      );
    });

    it("opens a menu sized to its content with the trigger's width as its minimum", () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      hideTabs('publications');
      openMore();
      expect(screen.getByRole('menu')).toHaveClass(
        'w-max',
        'min-w-(--radix-dropdown-menu-trigger-width)',
      );
    });

    it('leaves a tab that never moves out of the trigger', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      const trigger = within(moreTrigger());
      expect(trigger.queryByText('Overview')).toBeNull();
      expect(trigger.queryByText('Sessions')).toBeNull();
    });

    it('marks the label of the active candidate as the active one, and shows it to readers', () => {
      render(<TestOverflowTabs activeValue='publications' overflow={MoreOverflow} />);
      const label = within(moreTrigger()).getByText('Publications');
      expect(label).toHaveAttribute('data-strip-overflow-label', 'active');
      expect(label).not.toHaveAttribute('aria-hidden');
    });

    it('has no active label while the active tab is not a candidate', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(moreTrigger()).not.toContainHTML('data-strip-overflow-label="active"');
    });

    it('swaps no tab inline when the active tab is in More', () => {
      render(<TestOverflowTabs activeValue='publications' overflow={MoreOverflow} />);
      measureAt(520);
      expect(
        screen.getAllByRole('tab', { hidden: true }).map(tab => tab.dataset.value),
      ).toStrictEqual([
        'overview',
        'sessions',
        'achievements',
        'testimonials',
        'publications',
        'publications',
      ]);
    });
  });

  describe('the menu', () => {
    it.each<[string, TabsOverflow, readonly string[]]>([
      ['in source order by default', MoreOverflow, ['Testimonials', 'Publications']],
      [
        'in source order for the Source menu order',
        { ...MoreOverflow, menuOrder: 'source' },
        ['Testimonials', 'Publications'],
      ],
      [
        'in removal order for the Removal menu order',
        { ...MoreOverflow, menuOrder: 'removal' },
        ['Publications', 'Testimonials'],
      ],
    ])('lists the hidden candidates %s', (_case, overflow, expected) => {
      render(<TestOverflowTabs overflow={overflow} />);
      hideTabs('testimonials', 'publications');
      openMore();
      expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toStrictEqual(expected);
    });

    it('lists every hidden candidate before any measurement', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      hideTabs('achievements', 'testimonials', 'publications');
      openMore();
      expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toStrictEqual([
        'Achievements',
        'Testimonials',
        'Publications',
      ]);
    });

    it('leaves out a tab that is shown inline', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      hideTabs('publications');
      openMore();
      expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toStrictEqual([
        'Publications',
      ]);
    });

    it('lists nothing while every tab is shown', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      openMore();
      expect(screen.queryAllByRole('menuitem')).toHaveLength(0);
    });

    it('never lists a Never tab, even where the page hides it', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      hideTabs('overview', 'sessions', 'publications');
      openMore();
      expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toStrictEqual([
        'Publications',
      ]);
    });

    it('gives each item the tab height, muted unless active', () => {
      render(<TestOverflowTabs activeValue='publications' overflow={MoreOverflow} />);
      hideTabs('testimonials', 'publications');
      openMore();
      const item = screen.getByRole('menuitem', { name: 'Testimonials' });
      expect(item).toHaveClass(
        'px-4.5',
        'border',
        'border-transparent',
        'text-muted-foreground',
        'data-[active]:text-foreground',
        'py-1.5',
      );
      expect(item.className).not.toContain('@max-');
    });

    it('sets each item label through the shared tab label', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      hideTabs('publications');
      openMore();
      expect(
        within(screen.getByRole('menuitem', { name: 'Publications' })).getByText(
          (_content, element) => element?.classList.contains('leading-5') === true,
        ),
      ).toHaveClass('text-[13px]', 'font-semibold');
    });

    it('marks the active tab in the menu as current, and no other', () => {
      render(<TestOverflowTabs activeValue='publications' overflow={MoreOverflow} />);
      hideTabs('testimonials', 'publications');
      openMore();
      const active = screen.getByRole('menuitem', { name: 'Publications' });
      expect(active).toHaveAttribute('data-active');
      expect(active).toHaveAttribute('aria-current', 'true');
      const other = screen.getByRole('menuitem', { name: 'Testimonials' });
      expect(other).not.toHaveAttribute('data-active');
      expect(other).not.toHaveAttribute('aria-current');
    });

    it('reports the value of a tab picked from the menu', () => {
      const onValueChange = vi.fn<(value: string) => void>();
      render(<TestOverflowTabs onValueChange={onValueChange} overflow={MoreOverflow} />);
      hideTabs('publications');
      openMore();
      fireEvent.click(screen.getByRole('menuitem', { name: 'Publications' }));
      expect(onValueChange).toHaveBeenCalledWith('publications');
    });
  });

  describe('the style sheet', () => {
    it('hides the tabs in removal order, one more at each narrower step', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(document.body).toHaveTextContent('[data-strip-item="publications"]{display:none}');
      expect(document.body).toHaveTextContent('[data-strip-item="testimonials"]{display:none}');
    });

    it('never hides a pinned tab or a tab inside minVisible', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(document.body).not.toHaveTextContent('[data-strip-item="overview"]{display:none}');
      expect(document.body).not.toHaveTextContent('[data-strip-item="sessions"]{display:none}');
      expect(document.body).not.toHaveTextContent('[data-strip-item="achievements"]{display:none}');
    });

    it.each([12, 10, 8])('compresses the tab padding to %ipx in a step of its own', px => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(document.body).toHaveTextContent(`[data-strip-overflow]{padding-inline:${px}px}`);
    });

    it('starts a compact rail from the compact paddings, which skip the 12px step', () => {
      render(
        <Tabs
          aria-label='Profile'
          isCompact
          isSlideAnimationDisabled
          overflow={MoreOverflow}
          tabs={ProfileDefinitions}
        />,
      );
      expect(document.body).toHaveTextContent('[data-strip-overflow]{padding-inline:10px}');
      expect(document.body).toHaveTextContent('[data-strip-overflow]{padding-inline:8px}');
      expect(document.body).not.toHaveTextContent('[data-strip-overflow]{padding-inline:12px}');
    });

    it('never compresses the tab padding below 8px', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(document.body).not.toHaveTextContent('[data-strip-overflow]{padding-inline:6px}');
    });

    it('moves the first tab into More only once the padding is at its 8px floor', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      const sheet = document.body.textContent;
      const floor = sheet.indexOf('[data-strip-overflow]{padding-inline:8px}');
      const firstMove = sheet.indexOf('[data-strip-item="publications"]{display:none}');
      expect(floor).toBeGreaterThan(-1);
      expect(firstMove).toBeGreaterThan(floor);
    });

    it('writes the compression stretch block when asked to stretch at compression', () => {
      render(
        <Tabs
          aria-label='Profile'
          isSlideAnimationDisabled
          overflow={MoreOverflow}
          stretchFrom='compression'
          tabs={ProfileDefinitions}
        />,
      );
      expect(document.body.textContent).toMatch(CompressionStretchBlock);
    });

    it('stacks the fallback full width', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(document.body).toHaveTextContent(StackedFullWidthRule);
    });

    it('collapses the strip into the menu for the Menu fallback', () => {
      render(<TestOverflowTabs overflow={{ ...MoreOverflow, fallback: 'menu' }} />);
      expect(document.body).toHaveTextContent('[data-strip-collapsed]{display:revert-layer}');
      expect(
        screen
          .getAllByRole('tab', { hidden: true })
          .some(tab => tab.hasAttribute('data-strip-collapsed')),
      ).toBe(true);
    });

    it('renders no collapsed menu for a fallback that keeps the row or column', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(
        screen
          .getAllByRole('tab', { hidden: true })
          .some(tab => tab.hasAttribute('data-strip-collapsed')),
      ).toBe(false);
    });

    it('lets a row step keep its own width', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      expect(document.body).toHaveTextContent('width:revert-layer');
    });
  });

  describe('a vertical rail', () => {
    it('fills the width of its container', () => {
      render(<Tabs aria-label='Profile' layout={LabelsColumn} tabs={ProfileDefinitions} />);
      expect(screen.getByRole('tablist', { name: 'Profile' })).toHaveClass('w-full');
    });

    it('stacks a laddered rail full width at its last step', () => {
      render(<Tabs aria-label='Profile' layout={AutoStripLadder} tabs={ProfileDefinitions} />);
      expect(document.body).toHaveTextContent(StackedFullWidthRule);
    });
  });

  describe('a menu entry', () => {
    it('runs the onSelect of a composed tab with its value, and selects it', () => {
      const onSelect = vi.fn<(value: string) => void>();
      render(
        <Tabs aria-label='Profile' isSlideAnimationDisabled overflow={MoreOverflow}>
          <Tab href='#one' label='One' overflow='never' value='one' />
          <Tab href='#two' label='Two' onSelect={onSelect} value='two' />
        </Tabs>,
      );
      hideTabs('two');
      openMore();
      fireEvent.click(screen.getByRole('menuitem', { name: 'Two' }));
      expect(onSelect).toHaveBeenCalledWith('two');
      expect(moreTrigger()).toHaveAttribute('data-value', 'two');
    });

    it('selects a composed tab that declares no onSelect without failing', () => {
      render(
        <Tabs aria-label='Profile' isSlideAnimationDisabled overflow={MoreOverflow}>
          <Tab href='#one' label='One' overflow='never' value='one' />
          <Tab href='#two' label='Two' value='two' />
        </Tabs>,
      );
      hideTabs('two');
      openMore();
      fireEvent.click(screen.getByRole('menuitem', { name: 'Two' }));
      expect(moreTrigger()).toHaveAttribute('data-value', 'two');
    });

    it('renders as the element a tab supplies, carrying its label', () => {
      render(
        <Tabs
          aria-label='Profile'
          isSlideAnimationDisabled
          overflow={MoreOverflow}
          tabs={[
            { href: '#one', label: 'One', overflow: 'never', value: 'one' },
            {
              label: 'Two',
              render: <a aria-label='Two' className='custom-link' href='#two' />,
              value: 'two',
            },
          ]}
        />,
      );
      hideTabs('two');
      openMore();
      const item = screen.getByRole('menuitem', { name: 'Two' });
      expect(item.tagName).toBe('A');
      expect(item).toHaveClass('custom-link');
      expect(item).toHaveAttribute('href', '#two');
    });

    it('shows the icon and the count of a tab beside its label', () => {
      render(
        <Tabs
          aria-label='Profile'
          isSlideAnimationDisabled
          overflow={MoreOverflow}
          tabs={[
            { href: '#one', label: 'One', overflow: 'never', value: 'one' },
            {
              count: 4,
              href: '#two',
              icon: <svg data-testid='icon' />,
              label: 'Two',
              value: 'two',
            },
          ]}
        />,
      );
      hideTabs('two');
      openMore();
      const item = screen.getByRole('menuitem', { name: /Two/ });
      expect(within(item).getByTestId('icon')).toBeInTheDocument();
      expect(item).toHaveTextContent('4');
      expect(within(item).getByText('4')).toHaveClass('font-semibold', 'tabular-nums');
      expect(within(item).getByText('4')).not.toHaveAttribute('data-slot');
    });

    it('renders a tab with a destination as a link', () => {
      render(<TestOverflowTabs overflow={MoreOverflow} />);
      hideTabs('publications');
      openMore();
      const item = screen.getByRole('menuitem', { name: 'Publications' });
      expect(item.tagName).toBe('A');
      expect(item).toHaveAttribute('href', '#publications');
    });

    it('renders a tab with neither destination nor element as a plain item that selects', () => {
      const onValueChange = vi.fn<(value: string) => void>();
      render(
        <Tabs
          aria-label='Profile'
          isSlideAnimationDisabled
          onValueChange={onValueChange}
          overflow={MoreOverflow}
          tabs={[
            { label: 'One', onSelect: vi.fn(), overflow: 'never', value: 'one' },
            { label: 'Two', onSelect: vi.fn(), value: 'two' },
          ]}
        />,
      );
      hideTabs('two');
      openMore();
      const item = screen.getByRole('menuitem', { name: 'Two' });
      expect(item.tagName).not.toBe('A');
      fireEvent.click(item);
      expect(onValueChange).toHaveBeenCalledWith('two');
    });
  });

  describe('the defaults', () => {
    it('keeps one tab inline at the narrowest step when minVisible is not given', () => {
      render(<TestOverflowTabs overflow={{ moreLabel: 'More' }} />);
      expect(document.body).toHaveTextContent('[data-strip-item="achievements"]{display:none}');
      expect(document.body).not.toHaveTextContent('[data-strip-item="overview"]{display:none}');
    });

    it('ignores a child that is not a tab element', () => {
      render(
        <Tabs aria-label='Profile' isSlideAnimationDisabled overflow={MoreOverflow}>
          stray text
          <Tab href='#one' label='One' value='one' />
        </Tabs>,
      );
      expect(screen.getAllByRole('tab', { hidden: true }).map(tab => tab.dataset.value)).toContain(
        'one',
      );
    });
  });

  describe('icon placement', () => {
    const iconTabs: TabDefinitions = [
      {
        href: '#a',
        icon: <svg data-testid='icon-a' />,
        label: 'Alpha',
        overflow: 'never',
        value: 'a',
      },
      { href: '#b', icon: <svg data-testid='icon-b' />, label: 'Beta', value: 'b' },
      { href: '#c', icon: <svg data-testid='icon-c' />, label: 'Gamma', value: 'c' },
    ];

    const iconsStep = 'clip:rect(0,0,0,0)';

    const TestIconTabs: FC<{ readonly overflow: TabsOverflow }> = ({ overflow }) => (
      <Tabs aria-label='Icons' isSlideAnimationDisabled overflow={overflow} tabs={iconTabs} />
    );

    it('shows an icon on every row tab and More item by default', () => {
      render(<TestIconTabs overflow={MoreOverflow} />);
      expect(screen.getByTestId('icon-a')).toBeInTheDocument();
      hideTabs('c');
      openMore();
      expect(
        within(screen.getByRole('menuitem', { name: 'Gamma' })).getByTestId('icon-c'),
      ).toBeInTheDocument();
    });

    it('shows no icon on a row tab or a More item when icons live in the collapsed menu', () => {
      render(<TestIconTabs overflow={{ ...MoreOverflow, iconPlacement: 'collapsed-menu' }} />);
      expect(screen.queryByTestId('icon-a')).toBeNull();
      hideTabs('c');
      openMore();
      expect(screen.queryByTestId('icon-c')).toBeNull();
      expect(screen.getByRole('menuitem', { name: 'Gamma' })).toBeInTheDocument();
    });

    it('tries an icons-only step when every tab has an icon and icons are shown', () => {
      render(<TestIconTabs overflow={{ ...MoreOverflow, steps: ['labels', 'icons'] }} />);
      expect(document.body).toHaveTextContent(iconsStep);
    });

    it('forces no icons-only step when icons live in the collapsed menu', () => {
      render(
        <TestIconTabs
          overflow={{
            ...MoreOverflow,
            iconPlacement: 'collapsed-menu',
            steps: ['labels', 'icons'],
          }}
        />,
      );
      expect(document.body).not.toHaveTextContent(iconsStep);
    });

    it('shows each icon in the collapsed menu trigger and its items', () => {
      render(
        <TestIconTabs
          overflow={{ ...MoreOverflow, fallback: 'menu', iconPlacement: 'collapsed-menu' }}
        />,
      );
      const collapsed = screen
        .getAllByRole('tab', { hidden: true })
        .find(tab => tab.hasAttribute('data-strip-collapsed'));
      expect(collapsed).toBeDefined();
      for (const name of ['a', 'b', 'c']) {
        expect(within(collapsed ?? document.body).getByTestId(`icon-${name}`)).toBeInTheDocument();
      }
      fireEvent.keyDown(collapsed ?? document.body, { key: 'Enter' });
      expect(
        within(screen.getByRole('menuitem', { name: 'Beta' })).getByTestId('icon-b'),
      ).toBeInTheDocument();
    });
  });

  describe('a navigation rail', () => {
    it('draws its More trigger as a plain button and marks the current page in the menu', () => {
      render(
        <Tabs
          aria-label='Profile'
          defaultValue='publications'
          isNavigation
          isSlideAnimationDisabled
          overflow={MoreOverflow}
          tabs={ProfileDefinitions}
        />,
      );
      expect(moreTrigger()).not.toHaveAttribute('role');
      expect(moreTrigger()).not.toHaveAttribute('aria-selected');
      hideTabs('publications');
      openMore();
      expect(screen.getByRole('menuitem', { name: 'Publications' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });
  });
});

interface TestOverflowMenuProps {
  readonly hasIndicator?: boolean;
  readonly isActiveOutlined?: boolean;
}

const MenuEntries: readonly TabMenuEntry[] = [
  { label: 'Alpha', onSelect: vi.fn(), value: 'alpha' },
  { label: 'Beta', onSelect: vi.fn(), value: 'beta' },
];

const TestOverflowMenu: FC<TestOverflowMenuProps> = ({
  hasIndicator = false,
  isActiveOutlined = false,
}) => (
  <TabsContext
    value={{
      activeValue: null,
      hasIndicator,
      iconPlacement: 'all',
      isActiveOutlined,
      isCompact: false,
      isEqual: false,
      isIconOnly: false,
      isNavigation: false,
      labelsByValue: new Map(),
      longestLabelLength: undefined,
      select: vi.fn(),
    }}
  >
    <TabOverflowMenu active={null} label='More' tabs={MenuEntries} />
  </TabsContext>
);

describe('TabOverflowMenu on its own', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
  });

  it('lists every entry when it sits in no strip to read the shown tabs from', () => {
    render(<TestOverflowMenu />);
    fireEvent.keyDown(screen.getByRole('tab', { name: 'More' }), { key: 'Enter' });
    expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toStrictEqual([
      'Alpha',
      'Beta',
    ]);
  });

  it('closes again, and lists the entries once more on the next open', () => {
    render(<TestOverflowMenu />);
    const trigger = screen.getByRole('tab', { name: 'More' });
    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(screen.getAllByRole('menuitem')).toHaveLength(2);
  });

  it('draws the active surface itself while the rail renders no indicator', () => {
    render(<TestOverflowMenu />);
    expect(screen.getByRole('tab', { name: 'More' })).toContainHTML('data-strip-overflow-surface');
  });

  it('draws that surface as the shared selected surface, with a clear edge by default', () => {
    render(<TestOverflowMenu />);
    const surface = within(screen.getByRole('tab', { name: 'More' })).getByText(
      (_content, element) => element?.getAttribute('data-slot') === 'strip-selected-surface',
    );
    expect(surface).toHaveAttribute('data-slot', 'strip-selected-surface');
    expect(surface).toHaveClass('bg-surface-raised-border', 'border-transparent');
  });

  it('wears the gold edge on that surface only when the rail outlines its active tab', () => {
    const { unmount } = render(<TestOverflowMenu isActiveOutlined />);
    expect(screen.getByRole('tab', { name: 'More' }).innerHTML).toContain('border-primary');
    unmount();
    render(<TestOverflowMenu />);
    expect(screen.getByRole('tab', { name: 'More' }).innerHTML).not.toContain('border-primary');
  });

  it('draws no active surface of its own while the rail renders the indicator', () => {
    render(<TestOverflowMenu hasIndicator />);
    expect(screen.getByRole('tab', { name: 'More' })).not.toContainHTML(
      'data-strip-overflow-surface',
    );
  });
});
