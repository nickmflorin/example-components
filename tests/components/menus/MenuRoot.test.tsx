import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { MenuItem, MenuPanel, MenuRoot } from '../../../src/components/menus';

interface TestMenuProps {
  readonly onClick?: () => void;
  readonly onOpenChange?: (isOpen: boolean) => void;
}

const TestMenu = ({ onClick, onOpenChange }: TestMenuProps) => (
  <MenuRoot isDefaultOpen onOpenChange={onOpenChange} trigger={<button type='button'>Menu</button>}>
    <MenuPanel>
      <MenuItem onClick={onClick} title='Rename' />
      <MenuItem isDisabled title='Archive' />
    </MenuPanel>
  </MenuRoot>
);

describe('MenuRoot', () => {
  beforeAll(() => {
    global.ResizeObserver = class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    };
  });

  it('renders its rows as menu items without a selection mark or tint', () => {
    render(<TestMenu />);
    const item = screen.getByRole('menuitem', { name: 'Rename' });
    expect(item).toHaveTextContent('Rename');
    expect(item).not.toContainHTML('lucide-check');
    expect(item).not.toContainHTML('border-input-border');
    expect(item).not.toHaveClass('bg-primary/10');
  });

  it('calls onClick and closes when an item is chosen', async () => {
    expect.hasAssertions();
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    render(<TestMenu onClick={onClick} onOpenChange={onOpenChange} />);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it('sizes and classes its rows from the root, with an item own setting winning', () => {
    render(
      <MenuRoot
        isDefaultOpen
        itemClassName='px-4'
        itemHeight={36}
        minItemHeight={40}
        trigger={<button type='button'>Menu</button>}
      >
        <MenuPanel>
          <MenuItem title='Rename' />
          <MenuItem
            description='Move it out of the list'
            height={52}
            minHeight={48}
            title='Archive'
          />
        </MenuPanel>
      </MenuRoot>,
    );
    const rename = screen.getByRole('menuitem', { name: 'Rename' });
    const archive = screen.getByRole('menuitem', { name: /Archive/u });
    expect(rename).toHaveStyle({ height: '36px', minHeight: '40px' });
    expect(rename).toHaveClass('px-4');
    expect(archive).toHaveStyle({ height: '52px', minHeight: '48px' });
    expect(archive).toHaveTextContent('Move it out of the list');
  });

  it('does not act on a disabled item', async () => {
    expect.hasAssertions();
    const onOpenChange = vi.fn();
    render(<TestMenu onOpenChange={onOpenChange} />);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Archive' }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
