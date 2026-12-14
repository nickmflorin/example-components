import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TabDefinitions } from '../types';

import { Tab } from '../Tab';
import { Tabs } from '../Tabs';

import { stubResizeObserver, stubTabLayout } from './fixtures';

const onSelect = vi.fn();

const Definitions: TabDefinitions = [
  { label: 'Saved', onSelect, value: 'saved' },
  { label: 'Reading', onSelect, value: 'reading' },
  { label: 'Artifacts', onSelect, value: 'artifacts' },
];

const focusTab = (name: string): HTMLElement => {
  const tab = screen.getByRole('tab', { name });
  tab.focus();
  return tab;
};

describe('useTabKeyboardNavigation', () => {
  beforeAll(() => {
    stubTabLayout();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    stubResizeObserver();
  });

  it.each<[string, string, string, string]>([
    ['the next tab', 'Saved', 'ArrowRight', 'Reading'],
    ['the previous tab', 'Reading', 'ArrowLeft', 'Saved'],
    ['the last tab, wrapping backwards from the first', 'Saved', 'ArrowLeft', 'Artifacts'],
    ['the first tab, wrapping forwards from the last', 'Artifacts', 'ArrowRight', 'Saved'],
    ['the first tab', 'Reading', 'Home', 'Saved'],
    ['the last tab', 'Reading', 'End', 'Artifacts'],
  ])('moves focus to %s', (_case, from, key, expected) => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.keyDown(focusTab(from), { key });
    expect(screen.getByRole('tab', { name: expected })).toHaveFocus();
  });

  it('moves focus without selecting, so a link tab does not navigate on an arrow press', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.keyDown(focusTab('Saved'), { key: 'ArrowRight' });
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveAttribute('aria-selected', 'true');
  });

  it('activates the focused tab on the space key', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.keyDown(focusTab('Artifacts'), { key: ' ' });
    expect(onSelect).toHaveBeenCalledWith('artifacts');
    expect(screen.getByRole('tab', { name: 'Artifacts' })).toHaveAttribute('aria-selected', 'true');
  });

  it.each<[string, string, string, string]>([
    ['past the hidden tab going forwards', 'Saved', 'ArrowRight', 'Artifacts'],
    ['past the hidden tab going backwards', 'Artifacts', 'ArrowLeft', 'Saved'],
    ['to the last shown tab on End', 'Saved', 'End', 'Artifacts'],
  ])('moves focus %s', (_case, from, key, expected) => {
    render(
      <Tabs aria-label='Library sections'>
        <Tab label='Saved' onSelect={onSelect} value='saved' />
        <Tab label='Reading' onSelect={onSelect} style={{ display: 'none' }} value='reading' />
        <Tab label='Artifacts' onSelect={onSelect} value='artifacts' />
      </Tabs>,
    );
    fireEvent.keyDown(focusTab(from), { key });
    expect(screen.getByRole('tab', { name: expected })).toHaveFocus();
  });

  it('ignores a key that moves nothing', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    const tab = focusTab('Saved');
    fireEvent.keyDown(tab, { key: 'a' });
    expect(tab).toHaveFocus();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('ignores a key pressed while no tab holds focus', () => {
    render(<Tabs aria-label='Library sections' tabs={Definitions} />);
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Reading' })).not.toHaveFocus();
  });
});
