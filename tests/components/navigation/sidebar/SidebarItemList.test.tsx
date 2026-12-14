import type { FC } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { Star } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';

import { DropdownMenuContent } from '@/components/menus';
import { Sidebar } from '@/components/navigation/sidebar/Sidebar';
import { SidebarItemList } from '@/components/navigation/sidebar/SidebarItemList';
import type { SidebarItemDefinitions } from '@/components/navigation/sidebar/types';
import { SidebarItemForms } from '@/components/navigation/sidebar/types';

type ItemValue = 'end' | 'library';

interface TestRailProps {
  readonly items: SidebarItemDefinitions<ItemValue>;
  readonly onValueChange?: (value: ItemValue) => void;
}

const TestRail: FC<TestRailProps> = ({ items, onValueChange }) => (
  <Sidebar aria-label='Primary' form={SidebarItemForms.Expanded} width={240}>
    <SidebarItemList items={items} onValueChange={onValueChange} />
  </Sidebar>
);

describe('SidebarItemList', () => {
  it('renders one item per definition', () => {
    render(
      <TestRail
        items={[
          { icon: Star, label: 'Library', onSelect: vi.fn(), value: 'library' },
          { icon: Star, label: 'End', onSelect: vi.fn(), value: 'end' },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Library' })).toHaveAttribute(
      'data-value',
      'library',
    );
    expect(screen.getByRole('button', { name: 'End' })).toHaveAttribute('data-value', 'end');
  });

  it('hands an item its own handler the value and the click that selected it', () => {
    expect.hasAssertions();
    const received: { target: EventTarget | null; type: string; value: ItemValue }[] = [];
    render(
      <TestRail
        items={[
          {
            icon: Star,
            label: 'End',
            onSelect: (value, event) => {
              received.push({
                target: event?.currentTarget ?? null,
                type: event?.type ?? '',
                value,
              });
            },
            value: 'end',
          },
        ]}
      />,
    );
    const item = screen.getByRole('button', { name: 'End' });
    fireEvent.click(item);
    expect(received).toStrictEqual([{ target: item, type: 'click', value: 'end' }]);
  });

  it('still reports the value to the rail handler as well as the item handler', () => {
    const onSelect = vi.fn();
    const onValueChange = vi.fn();
    render(
      <TestRail
        items={[{ icon: Star, label: 'End', onSelect, value: 'end' }]}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'End' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('end');
  });

  it('keeps a handler that takes only the value working', () => {
    const received: ItemValue[] = [];
    render(
      <TestRail
        items={[
          {
            icon: Star,
            label: 'Library',
            onSelect: value => {
              received.push(value);
            },
            value: 'library',
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Library' }));
    expect(received).toStrictEqual(['library']);
  });

  it('selects an item that has no handler of its own through the rail handler alone', () => {
    const onValueChange = vi.fn();
    render(
      <TestRail
        items={[{ href: '/library', icon: Star, label: 'Library', value: 'library' }]}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole('link', { name: 'Library' }));
    expect(onValueChange).toHaveBeenCalledWith('library');
  });

  it('leaves a menu item as its menu trigger, with no selection handler', () => {
    const onValueChange = vi.fn();
    render(
      <TestRail
        items={[{ icon: Star, label: 'End', menu: <DropdownMenuContent />, value: 'end' }]}
        onValueChange={onValueChange}
      />,
    );
    const item = screen.getByRole('button', { name: 'End' });
    fireEvent.click(item);
    expect(item).toHaveAttribute('aria-haspopup', 'menu');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('does not select a loading item', () => {
    const onSelect = vi.fn();
    const onValueChange = vi.fn();
    render(
      <TestRail
        items={[{ icon: Star, isLoading: true, label: 'End', onSelect, value: 'end' }]}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'End' }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
