import type { Meta, StoryObj } from '@storybook/react-vite';

import { Skeleton } from '../../../shadcn/skeleton';

const meta = {
  component: Skeleton,
  title: 'ui/Skeleton',
} satisfies Meta<typeof Skeleton>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className='flex flex-col gap-3'>
      <Skeleton className='h-12 w-12 rounded-full' />
      <div className='space-y-2'>
        <Skeleton className='h-4 w-[250px]' />
        <Skeleton className='h-4 w-[200px]' />
      </div>
    </div>
  ),
};
