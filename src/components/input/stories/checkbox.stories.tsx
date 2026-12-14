import type { Meta, StoryObj } from '@storybook/react-vite';

import { Label } from '../../../shadcn/label';
import { Checkbox } from '../checkbox/Checkbox';

const meta = { component: Checkbox, title: 'ui/Checkbox' } satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <div className='flex flex-col gap-3'>
      <div className='flex items-center gap-2'>
        <Checkbox defaultChecked id='c1' />
        <Label htmlFor='c1'>Checked</Label>
      </div>
      <div className='flex items-center gap-2'>
        <Checkbox id='c2' />
        <Label htmlFor='c2'>Unchecked</Label>
      </div>
      <div className='flex items-center gap-2'>
        <Checkbox disabled id='c3' />
        <Label htmlFor='c3'>Disabled</Label>
      </div>
    </div>
  ),
};
