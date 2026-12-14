import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../buttons/Button';
import { FloatingSurface } from '../FloatingSurface';
import { Popover } from '../Popover';
import { PopoverPopup } from '../PopoverPopup';
import { PopoverTrigger } from '../PopoverTrigger';
import { FloatingSide } from '../types';

const meta = { title: 'ui/Popovers' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button>Open Popover</Button>
      </PopoverTrigger>
      <PopoverPopup>
        <p className='text-sm'>A popover holds any content its caller passes.</p>
      </PopoverPopup>
    </Popover>
  ),
};

export const HeaderAndFooter: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger>Open Details</PopoverTrigger>
      <PopoverPopup
        footer={<Button size='sm'>Save Changes</Button>}
        header={<h3 className='text-sm font-medium'>Session details</h3>}
        side={FloatingSide.Right}
        width='lg'
      >
        <p className='text-sm'>The body scrolls between the header and the footer.</p>
      </PopoverPopup>
    </Popover>
  ),
};

export const Surface: Story = {
  render: () => (
    <FloatingSurface className='relative' width='md'>
      <p className='p-2 text-sm'>The surface every popup and panel renders.</p>
    </FloatingSurface>
  ),
};
