import type { FC } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TabDefinitions } from '../types';

import { Tab } from '../Tab';
import { Tabs } from '../Tabs';

import { stubResizeObserver, stubTabLayout } from './fixtures';

const Definitions: TabDefinitions = [
  { count: 12, href: '#saved', label: 'Saved', value: 'saved' },
  { href: '#reading', label: 'Reading', value: 'reading' },
  { href: '#artifacts', label: 'Artifacts', value: 'artifacts' },
];

enum LibrarySection {
  Reading = 'reading',
  Saved = 'saved',
}

const SectionDefinitions: TabDefinitions<LibrarySection> = [
  { href: '#saved', label: 'Saved', value: LibrarySection.Saved },
  { href: '#reading', label: 'Reading', value: LibrarySection.Reading },
];

const TestComposedTabs: FC = () => (
  <Tabs aria-label='Library sections' defaultValue='reading'>
    <Tab label='Saved' onSelect={vi.fn()} value='saved' />
    <Tab label='Reading' onSelect={vi.fn()} value='reading' />
  </Tabs>
);

const TestValueOnlyChild: FC<{ readonly value: string }> = () => <span>Value only</span>;

describe('Tabs', () => {
  beforeAll(() => {
    stubTabLayout();
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
  });

  beforeEach(() => {
    stubResizeObserver();
  });

  it('renders one tab per definition, with the first one active', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    expect(screen.getByRole('tablist', { name: 'Library sections' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map(tab => tab.dataset.value)).toStrictEqual([
      'saved',
      'reading',
      'artifacts',
    ]);
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('honors a default value over the first definition', () => {
    render(<Tabs aria-label='Library sections' defaultValue='artifacts' tabs={Definitions} />);
    expect(screen.getByRole('tab', { name: 'Artifacts' })).toHaveAttribute('aria-selected', 'true');
  });

  it('activates the clicked tab and reports the new value', () => {
    const onValueChange = vi.fn();
    render(<Tabs aria-label='Library sections' onValueChange={onValueChange} tabs={Definitions} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Reading' }));
    expect(onValueChange).toHaveBeenCalledWith('reading');
    expect(screen.getByRole('tab', { name: 'Reading' })).toHaveAttribute('aria-selected', 'true');
  });

  it('reports the selection to both the tab and the rail, typed as declared', () => {
    const onSelect = vi.fn();
    const selected: LibrarySection[] = [];
    render(
      <Tabs
        aria-label='Library sections'
        onValueChange={value => selected.push(value)}
        tabs={[
          { ...SectionDefinitions[0], onSelect },
          { ...SectionDefinitions[1], onSelect },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Reading' }));
    expect(onSelect).toHaveBeenCalledWith(LibrarySection.Reading);
    expect(selected).toStrictEqual([LibrarySection.Reading]);
  });

  it('activates optimistically while the controlled value is still catching up', () => {
    const { rerender } = render(
      <Tabs aria-label='Library sections' tabs={Definitions} value='saved' />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Reading' }));
    expect(screen.getByRole('tab', { name: 'Reading' })).toHaveAttribute('aria-selected', 'true');

    rerender(<Tabs aria-label='Library sections' tabs={Definitions} value='artifacts' />);
    expect(screen.getByRole('tab', { name: 'Artifacts' })).toHaveAttribute('aria-selected', 'true');
  });

  it('renders composed children and shares the active value with them', () => {
    render(<TestComposedTabs />);
    expect(screen.getByRole('tab', { name: 'Reading' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveAttribute('aria-selected', 'false');
  });

  it('activates nothing when a composed rail names no default', () => {
    render(
      <Tabs aria-label='Library sections'>
        <Tab label='Saved' onSelect={vi.fn()} value='saved' />
      </Tabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveAttribute('aria-selected', 'false');
  });

  it('passes its density down to every tab', () => {
    render(<Tabs aria-label='Library sections' isCompact tabs={Definitions} />);
    expect(screen.getByRole('tab', { name: 'Artifacts' })).toHaveClass('px-3');
  });

  it('merges the caller class onto the rail', () => {
    render(<Tabs aria-label='Library sections' className='mt-6' tabs={Definitions} />);
    expect(screen.getByRole('tablist')).toHaveClass('mt-6', 'relative');
  });

  it(
    'surfaces the active tab in the server-rendered markup, ' + 'before any measurement has run',
    () => {
      const view = renderToStaticMarkup(<Tabs aria-label='Library sections' tabs={Definitions} />);
      expect(view).toContain('bg-surface-raised-border');
      expect(view).toContain('border-primary');
      expect(view).not.toContain('data-slot="tab-indicator"');
    },
  );

  it('hands the active surface to the indicator once the rail has measured its tabs', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    expect(screen.getByRole('presentation', { hidden: true })).toBeInTheDocument();
    const active = screen.getByRole('tab', { name: /Saved/ });
    expect(active.className).not.toContain('bg-surface-raised-border');
    expect(active).toHaveClass('text-foreground');
  });

  it('wears a gold edge on the active tab by default', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    expect(screen.getByRole('presentation', { hidden: true })).toHaveClass('border-primary');
  });

  it('wears no gold edge on the active tab once the rail turns it off', () => {
    render(<Tabs aria-label='Library sections' isActiveOutlined={false} tabs={Definitions} />);
    const indicator = screen.getByRole('presentation', { hidden: true });
    expect(indicator).toHaveClass('border-transparent');
    expect(indicator.className).not.toContain('border-primary');
  });

  it('wears no gold edge on the server-rendered active tab once the rail turns it off', () => {
    const view = renderToStaticMarkup(
      <Tabs aria-label='Library sections' isActiveOutlined={false} tabs={Definitions} />,
    );
    expect(view).toContain('bg-surface-raised-border');
    expect(view).not.toContain('border-primary');
  });

  it('draws the rail in the shared strip shell with a 5px gap between its tabs', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    expect(screen.getByRole('tablist')).toHaveAttribute('data-slot', 'tabs');
    expect(screen.getByRole('tablist')).toHaveClass(
      'gap-[5px]',
      'rounded-[10px]',
      'p-1',
      'border-surface-raised-border',
      'bg-surface-raised',
    );
  });

  it('lists a direct tab in the More menu but not a child carrying only a value', () => {
    render(
      <Tabs aria-label='Library sections' overflow={{ moreLabel: 'More' }}>
        <Tab href='#direct' label='Direct' overflow='always' value='direct' />
        <TestValueOnlyChild value='x' />
      </Tabs>,
    );
    fireEvent.keyDown(screen.getByRole('tab', { hidden: true, name: 'More' }), { key: 'Enter' });
    expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toStrictEqual(['Direct']);
    expect(screen.getByText('Value only')).toBeInTheDocument();
  });

  it('hides the divider on the first tab and after the active or hovered one', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    expect(screen.getByRole('tablist')).toHaveClass(
      '[&>[data-strip-item]:nth-child(1_of_[data-strip-item])]:before:hidden',
      '[&>[data-state=active]+*]:before:hidden',
      '[&>:hover+*]:before:hidden',
    );
  });

  it('claims no tablist role when the rail is navigation', () => {
    render(<Tabs aria-label='Library sections' isNavigation tabs={Definitions} />);
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
  });

  it('binds no arrow keys when the rail is navigation', () => {
    render(<Tabs aria-label='Library sections' isNavigation tabs={Definitions} />);
    const first = screen.getAllByRole('link')[0];
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(first).toHaveFocus();
  });
});
