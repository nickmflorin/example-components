import type { Meta, StoryObj } from '@storybook/react-vite';

import { Separator } from '../../../shadcn/separator';

const meta = { component: Separator, title: 'ui/Separator' } satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Both: Story = {
  render: () => (
    <div className='max-w-sm text-sm'>
      <p>Above</p>
      <Separator className='my-3' />
      <div className='flex h-6 items-center gap-3'>
        <span>Left</span>
        <Separator orientation='vertical' />
        <span>Right</span>
      </div>
    </div>
  ),
};
