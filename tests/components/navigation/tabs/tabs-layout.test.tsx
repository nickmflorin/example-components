import { renderToStaticMarkup, renderToString } from 'react-dom/server';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TabDefinitions } from '../../../../src/components/navigation/tabs/types';
import type { StripLayout } from '../../../../src/components/strips/util/layout';

import { TooltipProvider } from '../../../../src/components/floating/TooltipProvider';
import { Tab } from '../../../../src/components/navigation/tabs/Tab';
import { Tabs } from '../../../../src/components/navigation/tabs/Tabs';
import {
  AutoStripLadder,
  StripContent,
  StripOrientation,
} from '../../../../src/components/strips/util/layout';

class StubResizeObserver {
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

const IconsRow = {
  content: StripContent.Icons,
  orientation: StripOrientation.Horizontal,
} as const satisfies StripLayout;

const LabelsColumn = {
  content: StripContent.Labels,
  orientation: StripOrientation.Vertical,
} as const satisfies StripLayout;

const Definitions: TabDefinitions = [
  { count: 3, href: '#saved', label: 'Saved', value: 'saved' },
  { href: '#reading', label: 'Reading', value: 'reading' },
  { href: '#artifacts', label: 'Artifacts', value: 'artifacts' },
];

const DefinitionsWithIcons: TabDefinitions = [
  { count: 3, href: '#saved', icon: <svg />, label: 'Saved', value: 'saved' },
  { href: '#reading', icon: <svg />, label: 'Reading', value: 'reading' },
];

const InstanceAttribute = /data-strip-instance="([^"]+)"/;

describe('Tabs layout', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', StubResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders no wrapper and a list that does not wrap by default', () => {
    render(<Tabs aria-label='Library' isSlideAnimationDisabled tabs={Definitions} />);
    const rail = screen.getByRole('tablist', { name: 'Library' });
    expect(rail).toHaveClass('flex-nowrap', 'inline-flex');
    expect(rail).not.toHaveClass('flex-wrap');
    expect(document.body).not.toContainHTML('data-strip-instance');
  });

  it('restores wrapping when it is enabled', () => {
    render(<Tabs aria-label='Library' isSlideAnimationDisabled isWrapEnabled tabs={Definitions} />);
    const rail = screen.getByRole('tablist', { name: 'Library' });
    expect(rail).toHaveClass('flex-wrap');
    expect(rail).not.toHaveClass('flex-nowrap');
  });

  it('hides the labels of an icons layout while each label stays in the accessible name', () => {
    render(
      <Tabs
        aria-label='Library'
        isSlideAnimationDisabled
        layout={IconsRow}
        tabs={DefinitionsWithIcons}
      />,
    );
    expect(screen.getByRole('tablist', { name: 'Library' })).toHaveClass(
      '[&_[data-strip-label]]:sr-only',
    );
    expect(screen.getByRole('tab', { name: /Saved/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Reading/ })).toBeInTheDocument();
  });

  it('sets no title on an icon-only tab, whose label stays its accessible name', () => {
    render(
      <Tabs
        aria-label='Library'
        isSlideAnimationDisabled
        layout={IconsRow}
        tabs={DefinitionsWithIcons}
      />,
    );
    expect(screen.getByRole('tab', { name: /Saved/ })).not.toHaveAttribute('title');
    expect(screen.getByRole('tab', { name: /Reading/ })).not.toHaveAttribute('title');
  });

  it('shows the label as a tooltip when an icon-only tab is focused', async () => {
    expect.hasAssertions();
    render(
      <Tabs
        aria-label='Library'
        isSlideAnimationDisabled
        layout={IconsRow}
        tabs={DefinitionsWithIcons}
      />,
      { wrapper: TooltipProvider },
    );
    act(() => screen.getByRole('tab', { name: /Reading/ }).focus());
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Reading');
  });

  it('shows no tooltip and sets no title while the rail shows its labels', () => {
    render(<Tabs aria-label='Library' isSlideAnimationDisabled tabs={DefinitionsWithIcons} />, {
      wrapper: TooltipProvider,
    });
    const tab = screen.getByRole('tab', { name: /Reading/ });
    act(() => tab.focus());
    expect(tab).not.toHaveAttribute('title');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('names a composed icon-only tab by its label and tooltips it', async () => {
    expect.hasAssertions();
    render(
      <Tabs aria-label='Library' isSlideAnimationDisabled layout={IconsRow}>
        <Tab icon={<svg />} label='Saved' onSelect={vi.fn()} value='saved' />
        <Tab icon={<svg />} label='Reading' onSelect={vi.fn()} value='reading' />
      </Tabs>,
      { wrapper: TooltipProvider },
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).not.toHaveAttribute('title');
    act(() => screen.getByRole('tab', { name: 'Reading' }).focus());
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Reading');
  });

  it('leaves a tab with its own title when the rail still shows labels', () => {
    render(
      <Tabs aria-label='Library' isSlideAnimationDisabled>
        <Tab label='Saved' onSelect={vi.fn()} title='Custom' value='saved' />
        <Tab label='Reading' onSelect={vi.fn()} value='reading' />
      </Tabs>,
    );
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveAttribute('title', 'Custom');
    expect(screen.getByRole('tab', { name: 'Reading' })).not.toHaveAttribute('title');
  });

  it('stacks a vertical layout in a column and says so on a rail of tabs', () => {
    render(
      <Tabs
        aria-label='Library'
        isSlideAnimationDisabled
        layout={LabelsColumn}
        tabs={Definitions}
      />,
    );
    const rail = screen.getByRole('tablist', { name: 'Library' });
    expect(rail).toHaveClass('flex-col', 'flex-nowrap');
    expect(rail).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('stacks a vertical navigation rail without claiming an orientation', () => {
    render(
      <Tabs
        data-testid='rail'
        isNavigation
        isSlideAnimationDisabled
        layout={LabelsColumn}
        tabs={Definitions}
      />,
    );
    expect(screen.getByTestId('rail')).toHaveClass('flex-col');
    expect(screen.getByTestId('rail')).not.toHaveAttribute('aria-orientation');
  });

  it('wraps a ladder in a measured container carrying a container query', () => {
    render(
      <Tabs
        aria-label='Library'
        isSlideAnimationDisabled
        layout={AutoStripLadder}
        tabs={DefinitionsWithIcons}
      />,
    );
    expect(document.body).toContainHTML('data-strip-instance=');
    expect(document.body).toHaveTextContent('@container (width <');
    expect(screen.getByRole('tablist', { name: 'Library' })).toHaveClass('flex-nowrap');
  });

  it('gives every tab an equal share of a full-width rail', () => {
    render(
      <Tabs aria-label='Library' isSlideAnimationDisabled tabs={Definitions} tabWidths='equal' />,
    );
    expect(screen.getByRole('tablist', { name: 'Library' })).toHaveClass('flex', 'w-full');
    screen.getAllByRole('tab').forEach(tab => {
      expect(tab).toHaveClass('flex-1', 'basis-0');
    });
  });

  it('pads a shorter label toward the longest when widths are optimized', () => {
    const view = renderToStaticMarkup(
      <Tabs
        isSlideAnimationDisabled
        tabs={[
          { href: '#saved', label: 'Saved', value: 'saved' },
          { href: '#reading', label: 'Reading', value: 'reading' },
        ]}
        tabWidths='optimized'
      />,
    );

    expect(view).toContain('padding-left:calc(16px + 0.25ch);padding-right:calc(16px + 0.25ch)');
    expect(view).toContain('padding-left:calc(16px + 0ch);padding-right:calc(16px + 0ch)');
  });

  it("measures optimized padding from each tab's own string label", () => {
    const view = renderToStaticMarkup(
      <Tabs
        isSlideAnimationDisabled
        tabs={[
          { href: '#saved', label: 'Hi', value: 'saved' },
          { href: '#reading', label: 'Hello', value: 'reading' },
        ]}
        tabWidths='optimized'
      />,
    );

    expect(view).toContain('padding-left:calc(16px + 0.375ch);padding-right:calc(16px + 0.375ch)');
    expect(view).toContain('padding-left:calc(16px + 0ch);padding-right:calc(16px + 0ch)');
  });

  it('pads every composed tab toward the longest string label among them', () => {
    const view = renderToStaticMarkup(
      <Tabs isSlideAnimationDisabled tabWidths='optimized'>
        <Tab href='#saved' label='Saved' value='saved' />
        <Tab href='#reading' label='Reading' value='reading' />
        <Tab href='#long' label='An element label far longer than the rest' value='long' />
      </Tabs>,
    );

    expect(view).toContain('padding-left:calc(16px + 4.5ch);padding-right:calc(16px + 4.5ch)');
    expect(view).toContain('padding-left:calc(16px + 4.25ch);padding-right:calc(16px + 4.25ch)');
    expect(view).toContain('padding-left:calc(16px + 0ch);padding-right:calc(16px + 0ch)');
    expect(view.split('padding-left:calc(').length - 1).toBe(3);
  });

  it('keeps a later tab on its own padding when a tab between two is dropped', () => {
    const view = renderToStaticMarkup(
      <Tabs isSlideAnimationDisabled tabWidths='optimized'>
        <Tab href='#saved' label='Saved' value='saved' />
        {false}
        {null}
        <Tab href='#reading' label='Reading' value='reading' />
      </Tabs>,
    );

    expect(view.split('padding-left:calc(16px + 0.25ch)').length - 1).toBe(1);
    expect(view.split('padding-left:calc(16px + 0ch)').length - 1).toBe(1);
  });

  it('tooltips a later tab with its own label when a tab between two is dropped', async () => {
    expect.hasAssertions();
    render(
      <Tabs aria-label='Library' isSlideAnimationDisabled layout={IconsRow}>
        <Tab icon={<svg />} label='Saved' onSelect={vi.fn()} value='saved' />
        {false}
        {null}
        <Tab icon={<svg />} label='Reading' onSelect={vi.fn()} value='reading' />
        <Tab icon={<svg />} label='Artifacts' onSelect={vi.fn()} value='artifacts' />
      </Tabs>,
      { wrapper: TooltipProvider },
    );
    act(() => screen.getByRole('tab', { name: 'Artifacts' }).focus());
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Artifacts');
  });

  it('renders a wrapped Tab and a fragment child without listing them as tab definitions', () => {
    render(
      <Tabs aria-label='Library' isSlideAnimationDisabled overflow={{ moreLabel: 'More' }}>
        <Tab href='#direct' label='Direct' overflow='always' value='direct' />
        <div>
          <Tab href='#wrapped' label='Wrapped' overflow='always' value='wrapped' />
        </div>
        <>
          <Tab href='#fragmented' label='Fragmented' overflow='always' value='fragmented' />
          <Tab href='#grouped' label='Grouped' overflow='always' value='grouped' />
        </>
      </Tabs>,
    );

    expect(screen.getAllByText('Direct')).toHaveLength(2);
    expect(screen.getAllByText('Wrapped')).toHaveLength(1);
    expect(screen.getAllByText('Fragmented')).toHaveLength(1);
    expect(screen.getAllByText('Grouped')).toHaveLength(1);
  });

  it('hides the divider on the first tab and after the active or hovered one', () => {
    render(<Tabs aria-label='Library' isSlideAnimationDisabled tabs={Definitions} />);
    expect(screen.getByRole('tablist', { name: 'Library' })).toHaveClass(
      '[&>[data-strip-item]:nth-child(1_of_[data-strip-item])]:before:hidden',
      '[&>[data-state=active]+*]:before:hidden',
      '[&>:hover+*]:before:hidden',
    );
  });

  it('renders a count through the tabular control count', () => {
    render(<Tabs aria-label='Library' isSlideAnimationDisabled tabs={Definitions} />);
    expect(screen.getByText('3')).toHaveClass('font-semibold', 'tabular-nums');
    expect(screen.getByText('3')).not.toHaveAttribute('data-slot');
  });
});

describe('Tabs arrow keys', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', StubResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('moves focus with ArrowRight on a horizontal rail', () => {
    render(<Tabs aria-label='Library' isSlideAnimationDisabled tabs={Definitions} />);
    const [first, second] = screen.getAllByRole('tab');
    act(() => first.focus());
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(second).toHaveFocus();
  });

  it('ignores ArrowDown and ArrowUp on a horizontal rail, leaving the key to the page', () => {
    render(<Tabs aria-label='Library' isSlideAnimationDisabled tabs={Definitions} />);
    const [first] = screen.getAllByRole('tab');
    act(() => first.focus());
    const wasNotPrevented = fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowDown' });
    expect(wasNotPrevented).toBe(true);
    expect(first).toHaveFocus();
  });

  it('moves focus with ArrowDown and ArrowUp on a vertical rail, wrapping at the ends', () => {
    render(
      <Tabs
        aria-label='Library'
        isSlideAnimationDisabled
        layout={LabelsColumn}
        tabs={Definitions}
      />,
    );

    const [first, second, third] = screen.getAllByRole('tab');
    act(() => first.focus());
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowDown' });
    expect(second).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowUp' });
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowUp' });
    expect(third).toHaveFocus();
  });
});

describe('Tabs server render', () => {
  it('scopes the emitted style sheet to the instance rendered on the wrapper', () => {
    const view = renderToString(
      <Tabs isNavigation layout={AutoStripLadder}>
        <Tab href='#saved' icon={<svg />} label='Saved' value='saved' />
        <Tab href='#reading' icon={<svg />} label='Reading' value='reading' />
      </Tabs>,
    );

    const instance = InstanceAttribute.exec(view)?.at(1);
    expect(instance).toBeDefined();
    expect(view).toContain('<style>');
    expect(view).toContain('@container (width <');
    expect(view).toContain(`[data-strip-instance="${String(instance)}"]`);
  });
});
