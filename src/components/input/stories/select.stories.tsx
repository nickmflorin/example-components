import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../select/legacy/Select';

const meta = { component: Select, title: 'ui/Select' } satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Select>
      <SelectTrigger className='w-48'>
        <SelectValue placeholder='Pick an item' />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value='breck'>Dr. Andrew Breck</SelectItem>
        <SelectItem value='thiel'>Sofia Thiel</SelectItem>
        <SelectItem value='yost'>Marcus Yost</SelectItem>
      </SelectContent>
    </Select>
  ),
};
