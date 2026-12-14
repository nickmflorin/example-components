import type { FC, ReactNode } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../src/components/menus';

interface TestDropdownProps {
  readonly children: ReactNode;
}

const TestDropdown: FC<TestDropdownProps> = ({ children }) => (
  <DropdownMenu open>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuContent>{children}</DropdownMenuContent>
  </DropdownMenu>
);

describe('DropdownMenuItem', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.releasePointerCapture = vi.fn();
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders its title, description, icon and trailing content as one menu item', () => {
    render(
      <TestDropdown>
        <DropdownMenuItem
          description='Move it out of the list'
          icon={<svg data-testid='icon' />}
          title='Archive'
          trailing='⌘A'
        />
      </TestDropdown>,
    );
    const item = screen.getByRole('menuitem', { name: /Archive/u });
    expect(item).toHaveTextContent('ArchiveMove it out of the list⌘A');
    expect(item).toContainElement(screen.getByTestId('icon'));
  });

  it('renders an element child as the whole content, without structured parts around it', () => {
    render(
      <TestDropdown>
        <DropdownMenuItem>
          <span data-testid='region'>Whole region</span>
        </DropdownMenuItem>
      </TestDropdown>,
    );
    const item = screen.getByRole('menuitem', { name: 'Whole region' });
    expect(item).toContainElement(screen.getByTestId('region'));
    expect(item).not.toContainHTML('data-slot="menu-item-content"');
  });

  it('renders as the element it is given when asChild is set', () => {
    render(
      <TestDropdown>
        <DropdownMenuItem asChild>
          <a href='#roster'>Roster</a>
        </DropdownMenuItem>
      </TestDropdown>,
    );
    expect(screen.getByRole('menuitem', { name: 'Roster' })).toHaveAttribute('href', '#roster');
  });

  it('forwards the item props it does not own, and runs onSelect when chosen', () => {
    const onSelect = vi.fn();
    render(
      <TestDropdown>
        <DropdownMenuItem onSelect={onSelect} title='Delete' variant='destructive' />
      </TestDropdown>,
    );
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute(
      'data-variant',
      'destructive',
    );
  });
});
