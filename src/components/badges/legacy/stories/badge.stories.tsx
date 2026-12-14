import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../Badge';

const meta = { component: Badge, title: 'ui/Badge' } satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  render: () => (
    <div className='flex flex-wrap items-center gap-3'>
      <Badge>Default</Badge>
      <Badge variant='secondary'>Secondary</Badge>
      <Badge variant='destructive'>Destructive</Badge>
      <Badge variant='outline'>Outline</Badge>
      <Badge variant='ghost'>Ghost</Badge>
      <Badge variant='link'>Link</Badge>
    </div>
  ),
};
