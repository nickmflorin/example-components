import type { Meta, StoryObj } from '@storybook/react-vite';

import { Input } from '../Input';

const meta = { component: Input, title: 'ui/Input' } satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <div className='flex max-w-sm flex-col gap-3'>
      <Input placeholder='Your name' />
      <Input disabled placeholder='Disabled' />
      <Input aria-invalid='true' placeholder='Invalid' />
    </div>
  ),
};
