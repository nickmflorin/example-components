import type { FC, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TabsContext } from '../context';
import { Tab } from '../Tab';

const select = vi.fn();

const IconStrokeClass = /\[&(?:amp;)?(?:>|&gt;)svg\]:stroke-\[2\.25\]/;

interface TestTabsProps {
  readonly activeValue?: string;
  readonly children: ReactNode;
  readonly hasIndicator?: boolean;
  readonly iconPlacement?: 'all' | 'collapsed-menu';
  readonly isActiveOutlined?: boolean;
  readonly isCompact?: boolean;
  readonly isIconOnly?: boolean;
  readonly isNavigation?: boolean;
  readonly labelsByValue?: ReadonlyMap<string, string>;
  readonly longestLabelLength?: number;
}

const TestTabs: FC<TestTabsProps> = ({
  activeValue = 'saved',
  children,
  hasIndicator = false,
  iconPlacement = 'all',
  isActiveOutlined = false,
  isCompact = false,
  isIconOnly = false,
  isNavigation = false,
  labelsByValue = new Map(),
  longestLabelLength = undefined,
}) => (
  <TabsContext
    value={{
      activeValue,
      hasIndicator,
      iconPlacement,
      isActiveOutlined,
      isCompact,
      isEqual: false,
      isIconOnly,
      isNavigation,
      labelsByValue,
      longestLabelLength,
      select,
    }}
  >
    {children}
  </TabsContext>
);

describe('Tab', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders a button that reports the selection to the rail and to its own handler', () => {
    const onClick = vi.fn();
    const onSelect = vi.fn();
    render(
      <TestTabs>
        <Tab label='Reading' onClick={onClick} onSelect={onSelect} value='reading' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Reading' });
    expect(tab.tagName).toBe('BUTTON');
    expect(tab).toHaveAttribute('type', 'button');

    fireEvent.click(tab);
    expect(select).toHaveBeenCalledWith('reading');
    expect(onSelect).toHaveBeenCalledWith('reading');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders an anchor when the tab names a destination', () => {
    render(
      <TestTabs>
        <Tab href='#artifacts' label='Artifacts' value='artifacts' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Artifacts' });
    expect(tab.tagName).toBe('A');
    expect(tab).toHaveAttribute('href', '#artifacts');
    expect(tab).not.toHaveAttribute('type');
  });

  it('marks itself with its value as a strip item, which the overflow rules key on', () => {
    render(
      <TestTabs>
        <Tab label='Reading' onSelect={vi.fn()} value='reading' />
      </TestTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Reading' })).toHaveAttribute(
      'data-strip-item',
      'reading',
    );
  });

  it('keeps its overflow policy off the element', () => {
    render(
      <TestTabs>
        <Tab
          label='Reading'
          onSelect={vi.fn()}
          overflow='never'
          overflowPriority={2}
          value='reading'
        />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Reading' });
    expect(tab).not.toHaveAttribute('overflow');
    expect(tab).not.toHaveAttribute('overflowpriority');
  });

  it('renders through a supplied element, merging the tab class onto it', () => {
    render(
      <TestTabs>
        <Tab
          className='shrink-0'
          label='Documents'
          render={
            <a className='no-underline' href='#documents'>
              Ignored
            </a>
          }
          value='documents'
        />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Documents' });
    expect(tab.tagName).toBe('A');
    expect(tab).toHaveAttribute('href', '#documents');
    expect(tab).toHaveClass('no-underline', 'shrink-0');
  });

  it('keeps its own content when the supplied element brings children of its own', () => {
    render(
      <TestTabs>
        <Tab
          count={3}
          label='Documents'
          render={<a href='#documents'>Ignored</a>}
          value='documents'
        />
      </TestTabs>,
    );
    expect(screen.queryByText('Ignored')).toBeNull();
    expect(screen.getByRole('tab')).toContainElement(screen.getByText('Documents'));
    expect(screen.getByRole('tab')).toContainElement(screen.getByText('3'));
  });

  it.each<[string, string, string, string]>([
    ['the active tab in the tab order', 'saved', 'true', '0'],
    ['every other tab out of it', 'reading', 'false', '-1'],
  ])('puts %s', (_case, activeValue, ariaSelected, tabIndex) => {
    render(
      <TestTabs activeValue={activeValue}>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Saved' });
    expect(tab).toHaveAttribute('aria-selected', ariaSelected);
    expect(tab).toHaveAttribute('tabindex', tabIndex);
  });

  it('carries no tab semantics on a navigating rail, leaving its links in the tab order', () => {
    render(
      <TestTabs isNavigation>
        <Tab href='/library/saved' label='Saved' value='saved' />
      </TestTabs>,
    );
    const tab = screen.getByRole('link', { name: 'Saved' });
    expect(tab).not.toHaveAttribute('role');
    expect(tab).not.toHaveAttribute('aria-selected');
    expect(tab).not.toHaveAttribute('tabindex');
  });

  it.each<[string, string, null | string]>([
    ['names the open lane the current page', 'saved', 'page'],
    ['leaves every other lane without the current marker', 'reading', null],
  ])('%s', (_case, activeValue, ariaCurrent) => {
    render(
      <TestTabs activeValue={activeValue} isNavigation>
        <Tab href='/library/saved' label='Saved' value='saved' />
      </TestTabs>,
    );
    expect(screen.getByRole('link', { name: 'Saved' }).getAttribute('aria-current')).toBe(
      ariaCurrent,
    );
  });

  it('leaves aria-current off a tablist, even where a tab renders as a link', () => {
    render(
      <TestTabs>
        <Tab href='#saved' label='Saved' value='saved' />
      </TestTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).not.toHaveAttribute('aria-current');
  });

  it('renders the icon and the count alongside the label', () => {
    render(
      <TestTabs>
        <Tab
          count={12}
          icon={<svg data-testid='tab-icon' />}
          label='Saved'
          onSelect={vi.fn()}
          value='saved'
        />
      </TestTabs>,
    );
    expect(screen.getByTestId('tab-icon')).toBeInTheDocument();
    expect(screen.getByText('12')).toHaveClass('font-semibold', 'tabular-nums');
    expect(screen.getByText('12')).not.toHaveAttribute('data-slot');
  });

  it('leaves the icon out of a rail that shows icons only in its collapsed menu', () => {
    render(
      <TestTabs iconPlacement='collapsed-menu'>
        <Tab
          count={12}
          icon={<svg data-testid='tab-icon' />}
          label='Saved'
          onSelect={vi.fn()}
          value='saved'
        />
      </TestTabs>,
    );
    expect(screen.queryByTestId('tab-icon')).toBeNull();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it.each<[string, string, string]>([
    ['active', 'saved', 'reading'],
    ['inactive', 'reading', 'saved'],
  ])(
    'sets its label at 13px semibold on a fixed line height while %s',
    (_case, activeValue, value) => {
      render(
        <TestTabs activeValue={activeValue}>
          <Tab label='Saved' onSelect={vi.fn()} value={value} />
        </TestTabs>,
      );
      const label = screen.getByText(
        (_content, element) => element?.hasAttribute('data-strip-label') === true,
      );
      expect(label).toHaveClass('text-[13px]', 'leading-5', 'font-semibold');
      expect(screen.getByRole('tab', { name: 'Saved' }).className).not.toContain('font-semibold');
    },
  );

  it('puts its label and count in one wrapper, which the layout hides as a unit', () => {
    render(
      <TestTabs>
        <Tab count={12} label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const wrapper = screen.getByText(
      (_content, element) => element?.hasAttribute('data-strip-label') === true,
    );
    expect(screen.getByText('Saved')).not.toHaveAttribute('data-strip-label');
    expect(wrapper).toContainElement(screen.getByText('Saved'));
    expect(wrapper).toContainElement(screen.getByText('12'));
  });

  it('presses in on activation, as every pressable control does', () => {
    render(
      <TestTabs>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveClass(
      '[&:not([aria-haspopup])]:active:translate-y-[0.5px]',
      '[&:not([aria-haspopup])]:active:scale-[0.995]',
    );
  });

  it('draws its focus as an inset outline, with no border or ring color', () => {
    render(
      <TestTabs>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Saved' });
    expect(tab).toHaveClass(
      'outline-1',
      'outline-offset-[-1px]',
      'outline-transparent',
      'outline-solid',
      'focused:outline-focus',
      'aria-expanded:outline-2',
      'aria-expanded:outline-ring',
    );
    expect(tab.className).not.toContain('focus-visible:border-primary/40');
    expect(tab.className).not.toContain('ring-primary/35');
  });

  it('draws a divider before itself, which hover and the active state hide', () => {
    render(
      <TestTabs>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveClass(
      'before:absolute',
      'before:-left-[3px]',
      'before:w-px',
      'before:bg-border',
      'hover:before:hidden',
      'data-[state=active]:before:hidden',
    );
  });

  it('draws its icon with a heavier stroke', () => {
    render(
      <TestTabs>
        <Tab icon={<svg data-testid='tab-icon' />} label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' }).innerHTML).toMatch(IconStrokeClass);
  });

  it.each<[string, string]>([
    ['active', 'saved'],
    ['inactive', 'reading'],
  ])('draws its %s icon in the color of the text beside it', (_case, activeValue) => {
    render(
      <TestTabs activeValue={activeValue}>
        <Tab icon={<svg data-testid='tab-icon' />} label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const { innerHTML } = screen.getByRole('tab', { name: 'Saved' });
    expect(innerHTML).toContain('text-current');
    expect(innerHTML).not.toContain('text-primary');
  });

  it('names the tab by its label alone, which text queries find once', () => {
    render(
      <TestTabs>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(screen.getAllByText('Saved')).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'Saved' })).toBeInTheDocument();
  });

  it.each<[string, boolean, string]>([
    ['regular', false, 'py-1.5'],
    ['compact', true, 'py-1'],
  ])('sets its %s vertical padding once, at every width', (_case, isCompact, expected) => {
    render(
      <TestTabs isCompact={isCompact}>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Saved' });
    expect(tab).toHaveClass(expected);
    expect(tab.className).not.toContain('@max-');
    expect(tab.className).not.toContain('tablet-lg-up:py');
  });

  it.each<[string, boolean, string]>([
    ['the comfortable sizing by default', false, 'px-4'],
    ['the compact sizing when the rail is compact', true, 'px-3'],
  ])('takes %s', (_case, isCompact, expected) => {
    render(
      <TestTabs isCompact={isCompact}>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveClass(expected);
  });

  it.each<[string, boolean, boolean]>([
    ['draws its own selected fill while the rail renders no indicator', false, true],
    ['leaves the fill to the indicator once the rail renders one', true, false],
  ])('%s', (_case, hasIndicator, hasOwnSurface) => {
    render(
      <TestTabs hasIndicator={hasIndicator}>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Saved' });
    expect(tab.className.includes('bg-surface-raised-border')).toBe(hasOwnSurface);
    expect(tab).toHaveClass('text-foreground');
  });

  it.each<[string, boolean, string]>([
    ['a gold edge when the rail outlines its active tab', true, 'border-primary'],
    ['a clear edge when the rail does not', false, 'border-transparent'],
  ])('wears %s', (_case, isActiveOutlined, expected) => {
    render(
      <TestTabs isActiveOutlined={isActiveOutlined}>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveClass(expected);
  });

  it('keeps an inactive tab muted with a clear edge, and lifts it on hover', () => {
    render(
      <TestTabs activeValue='reading' isActiveOutlined>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Saved' });
    expect(tab).toHaveClass(
      'text-muted-foreground',
      'hover:bg-surface-raised-border/50',
      'hover:text-foreground',
      'border-transparent',
    );
    expect(tab.className).not.toContain('border-primary');
  });

  it('transitions its background only while inactive, so the indicator handoff is instant', () => {
    render(
      <TestTabs>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    const tab = screen.getByRole('tab', { name: 'Saved' });
    expect(tab).toHaveClass('transition-[color,transform]');
    expect(tab).toHaveClass('data-[state=inactive]:transition-[color,background-color,transform]');
  });

  it.each<[string, number | undefined, boolean, ReadonlyMap<string, string>]>([
    ['the rail measures no longest label', undefined, false, new Map([['saved', 'Saved']])],
    ['the rail is icon-only', 7, true, new Map([['saved', 'Saved']])],
    ['the rail lists no label for the tab', 7, false, new Map()],
  ])('keeps its uniform padding when %s', (_case, longest, isIconOnly, labels) => {
    const view = renderToStaticMarkup(
      <TestTabs isIconOnly={isIconOnly} labelsByValue={labels} longestLabelLength={longest}>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(view).not.toContain('padding-left');
  });

  it.each<[string, boolean, string]>([
    ['the comfortable padding by default', false, 'padding-left:calc(16px + '],
    ['the compact padding on a compact rail', true, 'padding-left:calc(12px + '],
  ])('pads toward the longest label from %s', (_case, isCompact, expected) => {
    const view = renderToStaticMarkup(
      <TestTabs
        isCompact={isCompact}
        labelsByValue={new Map([['saved', 'Saved']])}
        longestLabelLength={7}
      >
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </TestTabs>,
    );
    expect(view).toContain(expected);
  });

  it('reports the wiring mistake when it is rendered outside a rail', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Tab label='Saved' onSelect={vi.fn()} value='saved' />)).toThrow(
      'A <Tab /> must be rendered inside a <Tabs />.',
    );
    consoleError.mockRestore();
  });
});
