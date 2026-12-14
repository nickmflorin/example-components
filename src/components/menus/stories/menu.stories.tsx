import { Archive, Copy } from 'lucide-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../buttons/Button';
import { Icon } from '../../icons/Icon';
import { MenuItemContent } from '../items/MenuItemContent';
import { MenuItemDescription } from '../items/MenuItemDescription';
import { MenuItemIcon } from '../items/MenuItemIcon';
import { MenuItemTitle } from '../items/MenuItemTitle';
import { MenuItem } from '../MenuItem';
import { MenuPanel } from '../MenuPanel';
import { MenuRoot } from '../MenuRoot';

const meta = { title: 'ui/Menus' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Menu: Story = {
  render: () => (
    <MenuRoot trigger={<Button>Open Menu</Button>}>
      <MenuPanel>
        <MenuItem title='Rename Session' />
        <MenuItem title='Duplicate Session' />
        <MenuItem isDisabled title='Archive Session' />
      </MenuPanel>
    </MenuRoot>
  ),
};

export const MenuItemContentForms: Story = {
  render: () => (
    <MenuRoot trigger={<Button>Open Menu</Button>}>
      <MenuPanel>
        <MenuItem
          description='Keep a copy in your session list'
          icon={<Icon icon={Copy} />}
          title='Duplicate Session'
        />
        <MenuItem>
          <MenuItemContent>
            <MenuItemIcon>
              <Icon icon={Archive} />
            </MenuItemIcon>
            <span className='flex min-w-0 flex-1 flex-col'>
              <MenuItemTitle>Archive Session</MenuItemTitle>
              <MenuItemDescription>Hide it from the list without deleting it</MenuItemDescription>
            </span>
          </MenuItemContent>
        </MenuItem>
      </MenuPanel>
    </MenuRoot>
  ),
};
