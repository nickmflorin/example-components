import type { Meta, StoryObj } from '@storybook/react-vite';

import { StatusPill } from '../status-pill';

const meta = { component: StatusPill, title: 'dashboard/StatusPill' } satisfies Meta<
  typeof StatusPill
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <div className='flex items-center gap-3'>
      <StatusPill>Done</StatusPill>
      <StatusPill status='process'>In process</StatusPill>
    </div>
  ),
};
