import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../src/shadcn/tabs';

function renderTabs(props: Partial<React.ComponentProps<typeof Tabs>> = {}) {
  return render(
    <Tabs data-testid='tabs' defaultValue='all' {...props}>
      <TabsList>
        <TabsTrigger value='all'>All (3)</TabsTrigger>
        <TabsTrigger value='docs'>Docs (2)</TabsTrigger>
      </TabsList>
      <TabsContent value='all'>All content</TabsContent>
      <TabsContent value='docs'>Docs content</TabsContent>
    </Tabs>,
  );
}

describe('Tabs', () => {
  it('defaults to horizontal orientation', () => {
    renderTabs();
    expect(screen.getByTestId('tabs')).toHaveAttribute('data-orientation', 'horizontal');
    expect(screen.getByTestId('tabs')).toHaveAttribute('data-slot', 'tabs');
  });

  it('accepts a vertical orientation', () => {
    renderTabs({ orientation: 'vertical' });
    expect(screen.getByTestId('tabs')).toHaveAttribute('data-orientation', 'vertical');
  });

  it('renders TabsList with the default variant', () => {
    renderTabs();
    const list = screen.getByRole('tablist');
    expect(list).toHaveAttribute('data-slot', 'tabs-list');
    expect(list).toHaveAttribute('data-variant', 'default');
  });

  it('accepts the line variant on TabsList', () => {
    render(
      <Tabs defaultValue='all'>
        <TabsList variant='line'>
          <TabsTrigger value='all'>All</TabsTrigger>
        </TabsList>
        <TabsContent value='all'>All content</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole('tablist')).toHaveAttribute('data-variant', 'line');
  });

  it('shows the active tab content and switches on trigger click', () => {
    renderTabs();
    expect(screen.getByText('All content')).toBeVisible();
    // Radix activates a tab on mousedown (button 0), not the click event.
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Docs (2)' }), { button: 0 });
    expect(screen.getByText('Docs content')).toBeVisible();
  });

  it('applies data-slot to triggers and content', () => {
    renderTabs();
    expect(screen.getByRole('tab', { name: 'All (3)' })).toHaveAttribute(
      'data-slot',
      'tabs-trigger',
    );
    expect(screen.getByText('All content')).toHaveAttribute('data-slot', 'tabs-content');
  });
});
