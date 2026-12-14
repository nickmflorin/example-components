import type { FC, ReactNode } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { MenuItem, MenuPanel, MenuRoot } from '../../../src/components/menus';

interface TestMenuProps {
  readonly children: ReactNode;
  readonly onOpenChange?: (isOpen: boolean) => void;
}

const TestMenu: FC<TestMenuProps> = ({ children, onOpenChange }) => (
  <MenuRoot isDefaultOpen onOpenChange={onOpenChange} trigger={<button type='button'>Menu</button>}>
    <MenuPanel>{children}</MenuPanel>
  </MenuRoot>
);

describe('MenuItem', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders its title, description, icon and trailing content as one menu item', () => {
    render(
      <TestMenu>
        <MenuItem
          description='Move it out of the list'
          icon={<svg data-testid='icon' />}
          title='Archive'
          trailing='⌘A'
        />
      </TestMenu>,
    );
    const item = screen.getByRole('menuitem', { name: /Archive/u });
    expect(item).toHaveTextContent('ArchiveMove it out of the list⌘A');
    expect(item).toContainElement(screen.getByTestId('icon'));
  });

  it('renders an element child in place of the structured content region', () => {
    render(
      <TestMenu>
        <MenuItem>
          <span data-testid='region'>Whole region</span>
        </MenuItem>
      </TestMenu>,
    );
    expect(screen.getByRole('menuitem', { name: 'Whole region' })).toContainElement(
      screen.getByTestId('region'),
    );
  });

  it('merges its className onto the row and sets its height and minimum height', () => {
    render(
      <TestMenu>
        <MenuItem className='px-4' height={52} minHeight={48} title='Archive' />
      </TestMenu>,
    );
    const item = screen.getByRole('menuitem', { name: 'Archive' });
    expect(item).toHaveClass('px-4', 'text-xs-plus');
    expect(item).toHaveStyle({ height: '52px', minHeight: '48px' });
  });

  it('keeps the menu open after a click when shouldCloseOnClick is false', async () => {
    expect.hasAssertions();
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <TestMenu onOpenChange={onOpenChange}>
        <MenuItem onClick={onClick} shouldCloseOnClick={false} title='Rename' />
      </TestMenu>,
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('matches typeahead against a title given as text', () => {
    render(
      <TestMenu>
        <MenuItem title='Archive' />
        <MenuItem title='Zebra' />
      </TestMenu>,
    );
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'z' });
    expect(screen.getByRole('menuitem', { name: 'Zebra' })).toHaveAttribute('data-highlighted');
  });

  it('matches typeahead against its label over a title that is not text', () => {
    render(
      <TestMenu>
        <MenuItem title='Archive' />
        <MenuItem label='Zebra' title={<b>Quiet</b>} />
      </TestMenu>,
    );
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'z' });
    expect(screen.getByRole('menuitem', { name: 'Quiet' })).toHaveAttribute('data-highlighted');
  });
});
